'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { getCourierProvider } from '@/lib/couriers';
import { CourierProviderType } from '@/lib/couriers/types';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function createShipmentAction(
  orderId: string,
  courierProviderType: CourierProviderType,
  manualTrackingNumber?: string,
  manualTrackingUrl?: string,
  manualBookingRef?: string,
  notes?: string
) {
  try {
    const adminSession = await getAdminSession();
    const adminName = adminSession?.name || adminSession?.email || 'System';

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) return { success: false, error: 'Order not found' };

    const provider = getCourierProvider(courierProviderType);
    const config = provider.validateConfiguration();

    let trackingNumber = manualTrackingNumber;
    let trackingUrl = manualTrackingUrl;
    let bookingReference = manualBookingRef;

    // If using API-dependent provider and API credentials missing, return explicit state
    if (courierProviderType !== 'MANUAL') {
      if (!config.isConfigured) {
        if (!manualTrackingNumber) {
          return {
            success: false,
            configured: false,
            error: `${provider.displayName} API is not configured (${config.missingKeys.join(', ')} missing). You can still assign tracking manually.`,
          };
        }
      } else {
        // Dispatch to courier API
        const apiRes = await provider.createShipment({
          orderId: order.id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          shippingAddress: JSON.parse(order.shippingAddress || '{}'),
          items: order.items,
          codAmount: order.totalAmount,
        });

        if (!apiRes.success) {
          return { success: false, configured: apiRes.configured, error: apiRes.error };
        }

        trackingNumber = apiRes.trackingNumber || trackingNumber;
        trackingUrl = apiRes.trackingUrl || trackingUrl;
        bookingReference = apiRes.bookingReference || bookingReference;
      }
    }

    if (!trackingNumber) {
      trackingNumber = `${courierProviderType}-${order.orderNumber}-${Date.now().toString().slice(-4)}`;
    }

    const shipment = await prisma.shipment.create({
      data: {
        orderId: order.id,
        courierProvider: courierProviderType,
        trackingNumber: trackingNumber.trim(),
        trackingUrl: trackingUrl?.trim() || null,
        bookingReference: bookingReference?.trim() || null,
        shipmentStatus: 'BOOKED',
        shippedAt: new Date(),
        notes: notes || null,
      },
    });

    // Update Order status to SHIPPED if currently PENDING/CONFIRMED
    if (order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED') {
      await prisma.order.update({
        where: { id: order.id },
        data: { orderStatus: 'SHIPPED' },
      });

      await prisma.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: 'SHIPPED',
          note: `Shipment created via ${provider.displayName} (CN: ${trackingNumber})`,
          createdBy: adminName,
        },
      });
    }

    safeRevalidatePath(`/admin/orders/${order.id}`);
    safeRevalidatePath('/admin/orders');
    return { success: true, shipment };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateShipmentStatusAction(
  shipmentId: string,
  newStatus: string,
  rawStatus?: string
) {
  try {
    const adminSession = await getAdminSession();
    const adminName = adminSession?.name || adminSession?.email || 'System';

    const shipment = await prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: { order: true },
    });

    if (!shipment) return { success: false, error: 'Shipment not found' };

    const provider = getCourierProvider(shipment.courierProvider as CourierProviderType);
    const normalizedStatus = rawStatus ? provider.normalizeStatus(rawStatus) : newStatus;

    await prisma.shipment.update({
      where: { id: shipmentId },
      data: {
        shipmentStatus: normalizedStatus,
        rawProviderStatus: rawStatus || shipment.rawProviderStatus,
        lastTrackedAt: new Date(),
        deliveredAt: normalizedStatus === 'DELIVERED' ? new Date() : shipment.deliveredAt,
      },
    });

    // Update order status correspondingly
    let newOrderStatus = shipment.order.orderStatus;
    if (normalizedStatus === 'DELIVERED') newOrderStatus = 'DELIVERED';
    else if (normalizedStatus === 'OUT_FOR_DELIVERY') newOrderStatus = 'OUT_FOR_DELIVERY';
    else if (normalizedStatus === 'IN_TRANSIT') newOrderStatus = 'SHIPPED';
    else if (normalizedStatus === 'RETURN_TO_ORIGIN') newOrderStatus = 'RETURNED';

    if (newOrderStatus !== shipment.order.orderStatus) {
      await prisma.order.update({
        where: { id: shipment.orderId },
        data: { orderStatus: newOrderStatus },
      });

      await prisma.orderStatusHistory.create({
        data: {
          orderId: shipment.orderId,
          status: newOrderStatus,
          note: `Shipment tracking update: ${normalizedStatus} (${rawStatus || 'Manual Update'})`,
          createdBy: adminName,
        },
      });
    }

    safeRevalidatePath(`/admin/orders/${shipment.orderId}`);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
