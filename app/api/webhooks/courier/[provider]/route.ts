import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCourierProvider } from '@/lib/couriers';
import { CourierProviderType } from '@/lib/couriers/types';

export async function POST(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  try {
    const { provider } = await params;
    const providerUpper = provider.toUpperCase() as CourierProviderType;

    const authHeader = req.headers.get('x-courier-signature') || req.headers.get('authorization');
    const secretKey = process.env[`${providerUpper}_WEBHOOK_SECRET`] || process.env[`${providerUpper}_API_SECRET`];

    // Signature / authentication check
    if (secretKey && authHeader !== secretKey) {
      return NextResponse.json({ error: 'Unauthorized webhook signature' }, { status: 401 });
    }

    const body = await req.json();
    const trackingNumber = body.trackingNumber || body.cn || body.tracking_code;
    const rawStatus = body.status || body.event || body.shipment_status;

    if (!trackingNumber || !rawStatus) {
      return NextResponse.json({ error: 'Missing required trackingNumber or status payload' }, { status: 400 });
    }

    const shipment = await prisma.shipment.findFirst({
      where: { trackingNumber, courierProvider: providerUpper },
      include: { order: true },
    });

    if (!shipment) {
      return NextResponse.json({ error: 'Shipment not found for tracking number' }, { status: 404 });
    }

    const courierAdapter = getCourierProvider(providerUpper);
    const normalizedStatus = courierAdapter.normalizeStatus(rawStatus);

    // Update shipment status
    await prisma.shipment.update({
      where: { id: shipment.id },
      data: {
        shipmentStatus: normalizedStatus,
        rawProviderStatus: rawStatus,
        lastTrackedAt: new Date(),
        deliveredAt: normalizedStatus === 'DELIVERED' ? new Date() : shipment.deliveredAt,
      },
    });

    // Idempotent order update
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
          note: `Courier Webhook (${providerUpper}): ${rawStatus} -> Normalized: ${normalizedStatus}`,
          createdBy: `Webhook: ${providerUpper}`,
        },
      });
    }

    return NextResponse.json({ success: true, trackingNumber, status: normalizedStatus });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
