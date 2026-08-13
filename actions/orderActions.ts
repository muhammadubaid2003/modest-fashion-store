'use server';

import { prisma } from '@/lib/prisma';
import { checkoutSchema, CheckoutInput } from '@/schemas/checkout';
import { CartItem } from '@/types';
import { sendAdminPushNotification } from '@/services/pushNotification';

export interface CreateOrderResult {
  success: boolean;
  orderNumber?: string;
  orderId?: string;
  error?: string;
}

export async function createOrderAction(
  formData: CheckoutInput,
  cartItems: CartItem[],
  discountCodeStr?: string
): Promise<CreateOrderResult> {
  try {
    // 1. Validate Input
    const validatedData = checkoutSchema.parse(formData);

    if (!cartItems || cartItems.length === 0) {
      return { success: false, error: 'Your cart is empty' };
    }

    // Generate readable order number: ORD-XXXX (e.g. ORD-1057)
    const count = await prisma.order.count();
    const orderNumber = `ORD-${1050 + count + 1}`;

    // 2 & 3 & 4. Start database transaction to guarantee ACID concurrency & prevent overselling
    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsToCreate = [];

      for (const item of cartItems) {
        // Fetch current variant from DB inside transaction
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true },
        });

        if (!variant || variant.status !== 'ACTIVE') {
          throw new Error(`Product variant "${item.productName} (${item.color})"—is no longer available.`);
        }

        // Check inventory strictly inside transaction
        if (variant.stockQuantity < item.quantity) {
          throw new Error(
            `Insufficient stock for "${variant.product.name} - ${variant.color}". Only ${variant.stockQuantity} remaining.`
          );
        }

        const unitPrice = variant.priceOverride ?? variant.product.salePrice ?? variant.product.regularPrice;
        const itemTotal = unitPrice * item.quantity;
        subtotal += itemTotal;

        orderItemsToCreate.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          variantColor: variant.color,
          variantFabric: variant.fabric,
          variantSize: variant.size,
          sku: variant.sku,
          price: unitPrice,
          quantity: item.quantity,
          total: itemTotal,
        });

        // 9. Decrease variant inventory
        const newStock = variant.stockQuantity - item.quantity;
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stockQuantity: newStock },
        });

        // 10. Record Inventory Movement
        await tx.inventoryMovement.create({
          data: {
            variantId: variant.id,
            previousQuantity: variant.stockQuantity,
            change: -item.quantity,
            newQuantity: newStock,
            reason: 'SALE',
            note: `Order ${orderNumber}`,
          },
        });

        // Check if item went LOW STOCK or OUT OF STOCK for notifications
        if (newStock === 0) {
          await tx.notification.create({
            data: {
              title: 'OUT OF STOCK WARNING',
              message: `${variant.product.name} (${variant.color}) is now OUT OF STOCK!`,
              type: 'OUT_OF_STOCK',
              referenceId: variant.id,
            },
          });
        } else if (newStock <= variant.lowStockThreshold) {
          await tx.notification.create({
            data: {
              title: 'LOW STOCK WARNING',
              message: `${variant.product.name} (${variant.color}) crossed low stock threshold. Only ${newStock} remaining.`,
              type: 'LOW_STOCK',
              referenceId: variant.id,
            },
          });
        }
      }

      // Discount Code Calculation
      let discountAmount = 0;
      let appliedCode: string | null = null;

      if (discountCodeStr && discountCodeStr.trim()) {
        const discountRecord = await tx.discountCode.findUnique({
          where: { code: discountCodeStr.trim().toUpperCase() },
        });

        if (discountRecord && discountRecord.status === 'ACTIVE') {
          if (!discountRecord.minSubtotal || subtotal >= discountRecord.minSubtotal) {
            if (discountRecord.type === 'PERCENTAGE') {
              discountAmount = Math.round((subtotal * discountRecord.amount) / 100);
            } else {
              discountAmount = Math.min(subtotal, discountRecord.amount);
            }
            appliedCode = discountRecord.code;

            // Increment usage count
            await tx.discountCode.update({
              where: { id: discountRecord.id },
              data: { timesUsed: { increment: 1 } },
            });
          }
        }
      }

      // Fetch shipping fee from settings or default to 200
      const shippingFeeSetting = await tx.setting.findUnique({ where: { key: 'shipping_fee' } });
      const freeShippingThresholdSetting = await tx.setting.findUnique({ where: { key: 'free_shipping_threshold' } });

      const defaultShippingFee = shippingFeeSetting ? parseFloat(shippingFeeSetting.value) : 200;
      const freeThreshold = freeShippingThresholdSetting ? parseFloat(freeShippingThresholdSetting.value) : 3000;

      const shippingFee = subtotal >= freeThreshold ? 0 : defaultShippingFee;
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

      // 6. Upsert Customer & Address if provided
      let customerId: string | undefined = undefined;
      const existingCustomer = await tx.customer.findUnique({
        where: { email: validatedData.email },
      });

      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        const newCustomer = await tx.customer.create({
          data: {
            name: validatedData.fullName,
            email: validatedData.email,
            phone: validatedData.phone,
          },
        });
        customerId = newCustomer.id;
      }

      const shippingAddressJson = JSON.stringify({
        fullName: validatedData.fullName,
        phone: validatedData.phone,
        email: validatedData.email,
        address: validatedData.address,
        area: validatedData.area,
        city: validatedData.city,
        province: validatedData.province,
        postalCode: validatedData.postalCode || '',
      });

      // 7. Create Order
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          customerName: validatedData.fullName,
          customerEmail: validatedData.email,
          customerPhone: validatedData.phone,
          shippingAddress: shippingAddressJson,
          orderNotes: validatedData.orderNotes,
          paymentMethod: validatedData.paymentMethod,
          paymentStatus: 'PENDING',
          orderStatus: 'PENDING',
          subtotal,
          shippingFee,
          discountAmount,
          discountCode: appliedCode,
          totalAmount,
          items: {
            create: orderItemsToCreate,
          },
          statusHistory: {
            create: {
              status: 'PENDING',
              note: `Order placed by customer via Cash on Delivery${appliedCode ? ` (Discount Code: ${appliedCode})` : ''}`,
              createdBy: 'Customer',
            },
          },
        },
      });

      // 13. Create In-App Admin Notification
      await tx.notification.create({
        data: {
          title: `NEW ORDER ${orderNumber}`,
          message: `New order from ${validatedData.fullName} for Rs. ${totalAmount.toLocaleString()} (${validatedData.paymentMethod})`,
          type: 'NEW_ORDER',
          referenceId: order.id,
        },
      });

      return order;
    });

    // 14. Push Notification after transaction commit (never fails order if push fails)
    sendAdminPushNotification({
      title: `🛍️ New Order: ${orderNumber}`,
      message: `${validatedData.fullName} placed an order for Rs. ${result.totalAmount.toLocaleString()}`,
      url: `/admin/orders/${result.id}`,
      data: { orderId: result.id, orderNumber },
    }).catch(() => {});

    return {
      success: true,
      orderNumber: result.orderNumber,
      orderId: result.id,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function getOrderDetailsAction(orderNumber: string, phone: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!order) {
      return { success: false, error: 'Order not found. Please check your order number.' };
    }

    // Verify phone matches (last 7 digits or clean format comparison)
    const cleanOrderPhone = order.customerPhone.replace(/[^0-9]/g, '');
    const cleanInputPhone = phone.replace(/[^0-9]/g, '');

    if (
      !cleanOrderPhone.endsWith(cleanInputPhone.slice(-7)) &&
      !cleanInputPhone.endsWith(cleanOrderPhone.slice(-7))
    ) {
      return { success: false, error: 'Phone number does not match order record.' };
    }

    return { success: true, order };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
