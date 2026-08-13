'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function adjustInventoryAction(
  variantId: string,
  newQuantity: number,
  reason: 'RESTOCK' | 'SALE' | 'ADJUSTMENT' | 'RETURN' | 'DAMAGE',
  note?: string
) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';
    const adminName = adminSession?.name || adminSession?.email || 'Admin';

    if (newQuantity < 0) {
      return { success: false, error: 'Stock quantity cannot be negative' };
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant) {
      return { success: false, error: 'Variant not found' };
    }

    const previousQuantity = variant.stockQuantity;
    const change = newQuantity - previousQuantity;

    if (change === 0) {
      return { success: true, message: 'No change in stock quantity' };
    }

    await prisma.$transaction([
      prisma.productVariant.update({
        where: { id: variantId },
        data: { stockQuantity: newQuantity },
      }),
      prisma.inventoryMovement.create({
        data: {
          variantId,
          previousQuantity,
          change,
          newQuantity,
          reason,
          note: note || `Manual ${reason.toLowerCase()} by admin (${adminName})`,
        },
      }),
    ]);

    // System notifications for zero/low stock transition
    if (newQuantity === 0) {
      await prisma.notification.create({
        data: {
          title: 'OUT OF STOCK',
          message: `${variant.product.name} (${variant.color}) is now OUT OF STOCK!`,
          type: 'OUT_OF_STOCK',
          referenceId: variantId,
        },
      });
    } else if (newQuantity <= variant.lowStockThreshold) {
      await prisma.notification.create({
        data: {
          title: 'LOW STOCK',
          message: `${variant.product.name} (${variant.color}) is low on stock (${newQuantity} remaining).`,
          type: 'LOW_STOCK',
          referenceId: variantId,
        },
      });
    }

    safeRevalidatePath('/admin/inventory');
    safeRevalidatePath('/admin/products');
    safeRevalidatePath(`/products/${variant.product.slug}`);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
