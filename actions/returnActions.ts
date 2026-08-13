'use server';

import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/customerAuth';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function createReturnRequestAction(
  orderNumber: string,
  phone: string,
  reason: string,
  details: string,
  itemIds: string[]
) {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: { items: true },
    });

    if (!order) return { success: false, error: 'Order not found' };

    const cleanOrderPhone = order.customerPhone.replace(/[^0-9]/g, '');
    const cleanInputPhone = phone.replace(/[^0-9]/g, '');

    if (
      !cleanOrderPhone.endsWith(cleanInputPhone.slice(-7)) &&
      !cleanInputPhone.endsWith(cleanOrderPhone.slice(-7))
    ) {
      return { success: false, error: 'Phone number does not match order record.' };
    }

    if (!itemIds || itemIds.length === 0) {
      return { success: false, error: 'Please select at least one item to return/exchange.' };
    }

    const customerSession = await getCustomerSession();

    // Map special helper token 'ALL_ITEMS' to actual line item IDs if passed
    const resolvedItemIds = itemIds.includes('ALL_ITEMS')
      ? order.items.map((i) => i.id)
      : itemIds;

    const returnReq = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        customerId: customerSession?.id || order.customerId || null,
        reason,
        details,
        itemIdsJson: JSON.stringify(resolvedItemIds),
        status: 'REQUESTED',
      },
    });

    // Create admin notification
    await prisma.notification.create({
      data: {
        title: `RETURN REQUESTED ${order.orderNumber}`,
        message: `Return request submitted by ${order.customerName} for order ${order.orderNumber}. Reason: ${reason}`,
        type: 'RETURN_REQUEST',
        referenceId: returnReq.id,
      },
    });

    safeRevalidatePath('/account/returns');
    safeRevalidatePath('/admin/returns');
    return { success: true, returnId: returnReq.id };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateReturnStatusAction(
  returnId: string,
  newStatus: string,
  restockChoice?: 'RETURN_TO_STOCK' | 'DAMAGED',
  adminNotes?: string
) {
  try {
    const adminSession = await getAdminSession();
    const adminName = adminSession?.name || adminSession?.email || 'System';

    const returnReq = await prisma.returnRequest.findUnique({
      where: { id: returnId },
      include: { order: { include: { items: true } } },
    });

    if (!returnReq) return { success: false, error: 'Return request not found' };

    await prisma.$transaction(async (tx) => {
      // If admin chooses to return item to stock upon receipt
      if (
        (newStatus === 'RESTOCKED' || newStatus === 'ITEM_RECEIVED') &&
        restockChoice === 'RETURN_TO_STOCK' &&
        returnReq.status !== 'RESTOCKED'
      ) {
        const itemIds: string[] = JSON.parse(returnReq.itemIdsJson || '[]');

        for (const itemId of itemIds) {
          const item = returnReq.order.items.find((i) => i.id === itemId);
          if (item) {
            const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
            if (variant) {
              const previousQuantity = variant.stockQuantity;
              const newQuantity = previousQuantity + item.quantity;

              await tx.productVariant.update({
                where: { id: variant.id },
                data: { stockQuantity: newQuantity },
              });

              await tx.inventoryMovement.create({
                data: {
                  variantId: variant.id,
                  previousQuantity,
                  change: item.quantity,
                  newQuantity,
                  reason: 'RETURN',
                  note: `Customer return for order ${returnReq.order.orderNumber}`,
                },
              });
            }
          }
        }
      }

      await tx.returnRequest.update({
        where: { id: returnId },
        data: {
          status: newStatus,
          restockChoice: restockChoice || returnReq.restockChoice,
          adminNotes: adminNotes || returnReq.adminNotes,
        },
      });

      // Update Order Status to RETURNED or REFUNDED if applicable
      if (newStatus === 'REFUNDED' || newStatus === 'RESTOCKED') {
        await tx.order.update({
          where: { id: returnReq.orderId },
          data: { orderStatus: 'RETURNED' },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: returnReq.orderId,
            status: 'RETURNED',
            note: `Return processed: ${newStatus} (${restockChoice || 'No restock'})`,
            createdBy: adminName,
          },
        });
      }
    });

    safeRevalidatePath('/admin/returns');
    safeRevalidatePath(`/admin/orders/${returnReq.orderId}`);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
