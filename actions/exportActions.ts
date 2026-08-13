'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export interface ExportFilterInput {
  dateRange?: string;
  orderStatus?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  format?: 'SUMMARY' | 'ITEMS';
}

function sanitizeCsvCell(value: any): string {
  if (value === null || value === undefined) return '""';
  let str = String(value);

  // Formula injection protection: neutralize = + - @
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  // Escape quotes and wrap in double quotes
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function exportOrdersCsvAction(filters: ExportFilterInput) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';
    const adminEmail = adminSession?.email || 'admin@hayah.pk';

    const where: any = {};

    if (filters.orderStatus) where.orderStatus = filters.orderStatus;
    if (filters.paymentStatus) where.paymentStatus = filters.paymentStatus;
    if (filters.paymentMethod) where.paymentMethod = filters.paymentMethod;

    const now = new Date();
    if (filters.dateRange === 'today') {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      where.createdAt = { gte: todayStart };
    } else if (filters.dateRange === 'yesterday') {
      const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      where.createdAt = { gte: yesterdayStart, lt: todayStart };
    } else if (filters.dateRange === '7days') {
      where.createdAt = { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
    } else if (filters.dateRange === '30days') {
      where.createdAt = { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        shipments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });

    let csvContent = '';
    const isItemsFormat = filters.format === 'ITEMS';

    if (isItemsFormat) {
      const headers = [
        'Order Number',
        'Order Date',
        'Customer Name',
        'Phone',
        'Email',
        'Product Name',
        'SKU',
        'Color',
        'Fabric',
        'Size',
        'Quantity',
        'Unit Price',
        'Line Total',
        'Payment Method',
        'Order Status',
        'Courier',
        'Tracking CN',
      ];
      csvContent = headers.map(sanitizeCsvCell).join(',') + '\n';

      for (const ord of orders) {
        const shipment = ord.shipments[0];
        for (const item of ord.items) {
          const row = [
            ord.orderNumber,
            new Date(ord.createdAt).toISOString().split('T')[0],
            ord.customerName,
            ord.customerPhone,
            ord.customerEmail,
            item.productName,
            item.sku,
            item.variantColor,
            item.variantFabric,
            item.variantSize,
            item.quantity,
            item.price,
            item.total,
            ord.paymentMethod,
            ord.orderStatus,
            shipment?.courierProvider || 'N/A',
            shipment?.trackingNumber || 'N/A',
          ];
          csvContent += row.map(sanitizeCsvCell).join(',') + '\n';
        }
      }
    } else {
      const headers = [
        'Order Number',
        'Order Date',
        'Customer Name',
        'Phone',
        'Email',
        'Address',
        'Area',
        'City',
        'Province',
        'Postal Code',
        'Products Summary',
        'Total Items',
        'Subtotal',
        'Discount',
        'Shipping Fee',
        'Grand Total',
        'Payment Method',
        'Payment Status',
        'Order Status',
        'Courier',
        'Tracking CN',
      ];
      csvContent = headers.map(sanitizeCsvCell).join(',') + '\n';

      for (const ord of orders) {
        const address = JSON.parse(ord.shippingAddress || '{}');
        const shipment = ord.shipments[0];
        const prodsSummary = ord.items.map((i) => `${i.productName} (${i.variantColor}) x ${i.quantity}`).join(' | ');
        const totalItems = ord.items.reduce((sum, i) => sum + i.quantity, 0);

        const row = [
          ord.orderNumber,
          new Date(ord.createdAt).toISOString().split('T')[0],
          ord.customerName,
          ord.customerPhone,
          ord.customerEmail,
          address.address || '',
          address.area || '',
          address.city || '',
          address.province || '',
          address.postalCode || '',
          prodsSummary,
          totalItems,
          ord.subtotal,
          ord.discountAmount,
          ord.shippingFee,
          ord.totalAmount,
          ord.paymentMethod,
          ord.paymentStatus,
          ord.orderStatus,
          shipment?.courierProvider || 'N/A',
          shipment?.trackingNumber || 'N/A',
        ];
        csvContent += row.map(sanitizeCsvCell).join(',') + '\n';
      }
    }

    // Add UTF-8 BOM for Microsoft Excel compatibility
    const bomCsv = '\uFEFF' + csvContent;

    // Record Audit Log
    await prisma.auditLog.create({
      data: {
        adminUserId: adminId,
        adminEmail: adminEmail,
        action: 'ORDER_CSV_EXPORT',
        details: `Exported ${orders.length} orders (${filters.format || 'SUMMARY'} format, range: ${filters.dateRange || 'All'})`,
      },
    });

    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `${isItemsFormat ? 'order-items' : 'orders-summary'}-${dateStr}.csv`;

    return {
      success: true,
      filename,
      csvData: bomCsv,
      count: orders.length,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
