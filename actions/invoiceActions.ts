'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function getOrCreateInvoiceAction(orderId: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';
    const adminEmail = adminSession?.email || 'admin@hayah.pk';

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { invoice: true },
    });

    if (!order) return { success: false, error: 'Order not found' };

    if (order.invoice) {
      return { success: true, invoice: order.invoice };
    }

    // Stable invoice numbering strategy: INV-2026-XXXXXX
    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(1050 + count + 1).padStart(6, '0')}`;

    const invoice = await prisma.invoice.create({
      data: {
        orderId: order.id,
        invoiceNumber,
      },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        adminUserId: adminId,
        adminEmail: adminEmail,
        action: 'INVOICE_GENERATED',
        details: `Generated Invoice ${invoiceNumber} for Order ${order.orderNumber}`,
      },
    });

    return { success: true, invoice };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
