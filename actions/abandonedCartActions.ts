'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';
import { sendTransactionalEmail } from '@/services/emailService';
import crypto from 'crypto';

export async function syncCheckoutSessionAction(
  sessionId: string,
  cartItems: any[],
  customerName?: string,
  email?: string,
  phone?: string,
  customerId?: string
) {
  try {
    if (!sessionId || !cartItems || cartItems.length === 0) {
      return { success: false, error: 'Empty cart or session ID missing' };
    }

    let subtotal = 0;
    let itemCount = 0;

    for (const item of cartItems) {
      subtotal += (item.price || 0) * (item.quantity || 1);
      itemCount += item.quantity || 1;
    }

    const shippingFeeSetting = await prisma.setting.findUnique({ where: { key: 'shipping_fee' } });
    const freeShippingThresholdSetting = await prisma.setting.findUnique({ where: { key: 'free_shipping_threshold' } });
    const defaultShipping = shippingFeeSetting ? parseFloat(shippingFeeSetting.value) : 200;
    const freeThreshold = freeShippingThresholdSetting ? parseFloat(freeShippingThresholdSetting.value) : 3000;
    const shipping = subtotal >= freeThreshold ? 0 : defaultShipping;
    const total = subtotal + shipping;

    const existing = await prisma.abandonedCart.findUnique({ where: { sessionId } });

    if (existing) {
      // If already converted, do not update status back to active
      if (existing.recoveryStatus === 'CONVERTED') {
        return { success: true, cart: existing };
      }

      const updated = await prisma.abandonedCart.update({
        where: { id: existing.id },
        data: {
          customerId: customerId || existing.customerId,
          customerName: customerName || existing.customerName,
          email: email || existing.email,
          phone: phone || existing.phone,
          cartDataJson: JSON.stringify(cartItems),
          subtotal,
          shipping,
          total,
          itemCount,
          lastActivityAt: new Date(),
        },
      });
      return { success: true, cart: updated };
    } else {
      const secureToken = `ac_tok_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
      const tokenExpiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days

      const created = await prisma.abandonedCart.create({
        data: {
          sessionId,
          customerId: customerId || null,
          customerName: customerName || null,
          email: email || null,
          phone: phone || null,
          cartDataJson: JSON.stringify(cartItems),
          subtotal,
          shipping,
          total,
          itemCount,
          recoveryStatus: 'ACTIVE',
          secureToken,
          tokenExpiresAt,
        },
      });
      return { success: true, cart: created };
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function checkAndMarkAbandonedCartsAction() {
  try {
    const thresholdSetting = await prisma.setting.findUnique({ where: { key: 'abandoned_cart_threshold' } });
    const thresholdMinutes = thresholdSetting ? parseInt(thresholdSetting.value, 10) : 60;
    const cutoffDate = new Date(Date.now() - thresholdMinutes * 60 * 1000);

    const staleCarts = await prisma.abandonedCart.findMany({
      where: {
        recoveryStatus: 'ACTIVE',
        lastActivityAt: { lt: cutoffDate },
      },
    });

    for (const cart of staleCarts) {
      await prisma.abandonedCart.update({
        where: { id: cart.id },
        data: {
          recoveryStatus: 'ABANDONED',
          abandonedAt: new Date(),
        },
      });
    }

    safeRevalidatePath('/admin/abandoned-carts');
    return { success: true, count: staleCarts.length };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function markAbandonedCartConvertedAction(sessionId: string, orderId: string) {
  try {
    if (!sessionId) return { success: false };

    const cart = await prisma.abandonedCart.findUnique({ where: { sessionId } });
    if (!cart) return { success: false };

    await prisma.abandonedCart.update({
      where: { id: cart.id },
      data: {
        recoveryStatus: 'CONVERTED',
        recoveredAt: new Date(),
        convertedOrderId: orderId,
      },
    });

    safeRevalidatePath('/admin/abandoned-carts');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function restoreAbandonedCartAction(secureToken: string) {
  try {
    const cart = await prisma.abandonedCart.findUnique({
      where: { secureToken },
    });

    if (!cart) {
      return { success: false, error: 'Invalid or expired recovery link.' };
    }

    if (cart.tokenExpiresAt && new Date(cart.tokenExpiresAt) < new Date()) {
      return { success: false, error: 'This cart recovery link has expired.' };
    }

    const items = JSON.parse(cart.cartDataJson || '[]');
    const restoredItems: any[] = [];
    const notices: string[] = [];

    for (const item of items) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
        include: { product: true },
      });

      if (!variant || variant.status !== 'ACTIVE' || variant.product.status !== 'ACTIVE') {
        notices.push(`"${item.productName}" is no longer available and was removed.`);
        continue;
      }

      if (variant.stockQuantity <= 0) {
        notices.push(`"${variant.product.name} (${variant.color})" is OUT OF STOCK.`);
        continue;
      }

      const currentPrice = variant.priceOverride ?? variant.product.salePrice ?? variant.product.regularPrice;
      if (currentPrice !== item.price) {
        notices.push(`Price for "${variant.product.name}" updated to current price Rs. ${currentPrice.toLocaleString()}.`);
      }

      const validQuantity = Math.min(item.quantity, variant.stockQuantity);
      if (validQuantity < item.quantity) {
        notices.push(`Only ${validQuantity} units available for "${variant.product.name}".`);
      }

      restoredItems.push({
        ...item,
        price: currentPrice,
        quantity: validQuantity,
        maxStock: variant.stockQuantity,
      });
    }

    return {
      success: true,
      cart,
      restoredItems,
      notices,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function sendAbandonedCartEmailAction(abandonedCartId: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    const cart = await prisma.abandonedCart.findUnique({
      where: { id: abandonedCartId },
    });

    if (!cart || !cart.email) {
      return { success: false, error: 'Cart or customer email address not found' };
    }

    const storeNameSetting = await prisma.setting.findUnique({ where: { key: 'store_name' } });
    const storeName = storeNameSetting?.value || 'HAYAH Modest Wear';

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const recoveryUrl = `${baseUrl}/cart/recover/${cart.secureToken}`;

    const items = JSON.parse(cart.cartDataJson || '[]');
    const itemsListHtml = items
      .map((i: any) => `<li><strong>${i.productName}</strong> (${i.color}) x ${i.quantity} - Rs. ${(i.price * i.quantity).toLocaleString()}</li>`)
      .join('');

    const htmlBody = `
      <div style="font-family: serif, sans-serif; color: #1A1918; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #EFECE6;">
        <h2 style="color: #1A1918; text-transform: uppercase;">You left something behind at ${storeName}</h2>
        <p>Assalamu Alaikum ${cart.customerName || 'Valued Customer'},</p>
        <p>We noticed you started checking out but didn't finish your order. Your items are currently saved in your cart:</p>
        <ul style="line-height: 1.6;">${itemsListHtml}</ul>
        <p><strong>Cart Total: Rs. ${cart.total.toLocaleString()}</strong></p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${recoveryUrl}" style="background-color: #1A1918; color: #FCFBF7; padding: 14px 28px; text-decoration: none; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; display: inline-block;">
            RETURN TO YOUR CART &rarr;
          </a>
        </div>
        <p style="font-size: 12px; color: #8C8275;">If you need assistance, reply to this email or contact us via WhatsApp.</p>
      </div>
    `;

    const emailRes = await sendTransactionalEmail({
      to: cart.email,
      subject: `Complete your order at ${storeName}`,
      html: htmlBody,
    });

    await prisma.cartRecoveryAttempt.create({
      data: {
        abandonedCartId: cart.id,
        channel: 'EMAIL',
        status: emailRes.success ? 'SENT' : 'FAILED',
        recipient: cart.email,
        sentAt: emailRes.success ? new Date() : null,
        failedAt: emailRes.success ? null : new Date(),
        failureReason: emailRes.error || null,
        adminUserId: adminId,
      },
    });

    await prisma.abandonedCart.update({
      where: { id: cart.id },
      data: {
        recoveryStatus: 'RECOVERY_SENT',
        recoveryChannel: 'EMAIL',
        recoveryAttemptsCount: { increment: 1 },
        lastRecoverySentAt: new Date(),
      },
    });

    safeRevalidatePath(`/admin/abandoned-carts/${cart.id}`);
    safeRevalidatePath('/admin/abandoned-carts');
    return { success: true, message: `Recovery email sent to ${cart.email}` };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function recordManualWhatsAppRecoveryAction(abandonedCartId: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    const cart = await prisma.abandonedCart.findUnique({
      where: { id: abandonedCartId },
    });

    if (!cart || !cart.phone) {
      return { success: false, error: 'Cart or customer phone not found' };
    }

    await prisma.cartRecoveryAttempt.create({
      data: {
        abandonedCartId: cart.id,
        channel: 'WHATSAPP_MANUAL',
        status: 'SENT',
        recipient: cart.phone,
        sentAt: new Date(),
        adminUserId: adminId,
      },
    });

    await prisma.abandonedCart.update({
      where: { id: cart.id },
      data: {
        recoveryStatus: 'RECOVERY_SENT',
        recoveryChannel: 'WHATSAPP_MANUAL',
        recoveryAttemptsCount: { increment: 1 },
        lastRecoverySentAt: new Date(),
      },
    });

    safeRevalidatePath(`/admin/abandoned-carts/${cart.id}`);
    safeRevalidatePath('/admin/abandoned-carts');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateAbandonedCartStatusAction(abandonedCartId: string, recoveryStatus: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    await prisma.abandonedCart.update({
      where: { id: abandonedCartId },
      data: { recoveryStatus },
    });

    safeRevalidatePath(`/admin/abandoned-carts/${abandonedCartId}`);
    safeRevalidatePath('/admin/abandoned-carts');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function getAbandonedCartMetricsAction() {
  try {
    const [totalAbandonedCarts, abandonedValueResult, recoveredCarts, recoveredValueResult] = await Promise.all([
      prisma.abandonedCart.count({
        where: { recoveryStatus: { in: ['ABANDONED', 'RECOVERY_PENDING', 'RECOVERY_SENT', 'EXPIRED'] } },
      }),
      prisma.abandonedCart.aggregate({
        where: { recoveryStatus: { in: ['ABANDONED', 'RECOVERY_PENDING', 'RECOVERY_SENT', 'EXPIRED'] } },
        _sum: { total: true },
      }),
      prisma.abandonedCart.count({
        where: { recoveryStatus: 'CONVERTED' },
      }),
      prisma.abandonedCart.aggregate({
        where: { recoveryStatus: 'CONVERTED' },
        _sum: { total: true },
      }),
    ]);

    const totalCarts = totalAbandonedCarts + recoveredCarts;
    const recoveryRate = totalCarts > 0 ? ((recoveredCarts / totalCarts) * 100).toFixed(1) : '0.0';

    return {
      abandonedCarts: totalAbandonedCarts,
      abandonedValue: abandonedValueResult._sum.total || 0,
      recoveredCarts,
      recoveredRevenue: recoveredValueResult._sum.total || 0,
      recoveryRate: `${recoveryRate}%`,
    };
  } catch (err: unknown) {
    return {
      abandonedCarts: 0,
      abandonedValue: 0,
      recoveredCarts: 0,
      recoveredRevenue: 0,
      recoveryRate: '0.0%',
    };
  }
}
