'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string,
  note?: string
) {
  try {
    const adminSession = await getAdminSession();
    const adminName = adminSession?.name || adminSession?.email || 'System';

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    await prisma.$transaction([
      prisma.order.update({
        where: { id: orderId },
        data: {
          orderStatus: newStatus,
          paymentStatus: newStatus === 'DELIVERED' ? 'PAID' : order.paymentStatus,
        },
      }),
      prisma.orderStatusHistory.create({
        data: {
          orderId,
          status: newStatus,
          note: note || `Order status updated to ${newStatus} by admin`,
          createdBy: adminName,
        },
      }),
    ]);

    safeRevalidatePath('/admin/orders');
    safeRevalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
