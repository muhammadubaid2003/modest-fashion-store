import { getAdminSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Phone, MessageSquare, ArrowLeft, MapPin, User, Mail, Clock, ShoppingBag, Printer, FileText } from 'lucide-react';
import OrderStatusControl from '@/components/admin/OrderStatusControl';
import AdminShipmentControl from '@/components/admin/AdminShipmentControl';
import { getAllCourierConfigurations } from '@/lib/couriers';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { variant: { include: { product: true } } } },
      statusHistory: { orderBy: { createdAt: 'desc' } },
      shipments: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!order) {
    notFound();
  }

  const courierConfigs = getAllCourierConfigurations();
  const storeNameSetting = await prisma.setting.findUnique({ where: { key: 'store_name' } });
  const storeName = storeNameSetting?.value || 'HAYAH Modest Fashion';

  const address = JSON.parse(order.shippingAddress || '{}');

  const cleanPhone = order.customerPhone.replace(/[^0-9]/g, '');
  const waMessage = encodeURIComponent(
    `Assalamu Alaikum ${order.customerName},\n\nWe are contacting you regarding your order ${order.orderNumber} from ${storeName}.`
  );
  const waUrl = `https://wa.me/${cleanPhone.startsWith('92') ? cleanPhone : '92' + cleanPhone.replace(/^0/, '')}?text=${waMessage}`;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="p-2 border border-stone-200 rounded-md hover:bg-stone-100 text-stone-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-serif text-stone-900">Order: {order.orderNumber}</h1>
            <p className="text-xs text-stone-500">
              Placed on {new Date(order.createdAt).toLocaleString()} | Payment: {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
        </div>

        {/* Action Buttons: Print Invoice, Packing Slip, Call & WhatsApp */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/orders/${order.id}/invoice`}
            target="_blank"
            className="px-3 py-2 bg-stone-900 text-amber-100 text-xs font-semibold rounded hover:bg-stone-800 transition-colors flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>PRINT INVOICE</span>
          </Link>

          <Link
            href={`/admin/orders/${order.id}/packing-slip`}
            target="_blank"
            className="px-3 py-2 bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded hover:bg-stone-200 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>PACKING SLIP</span>
          </Link>

          <a
            href={`tel:${order.customerPhone}`}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold rounded flex items-center gap-1.5 transition-colors"
          >
            <Phone className="w-4 h-4 text-stone-700" />
            <span>CALL</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WHATSAPP</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Items & Shipping (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchased Items Card */}
          <div className="bg-white rounded-lg border border-stone-200 shadow-sm p-6 space-y-4">
            <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-stone-700" />
              <span>Purchased Items ({order.items.length})</span>
            </h3>

            <div className="divide-y divide-stone-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-stone-100 rounded overflow-hidden border border-stone-200 flex-shrink-0">
                      <img
                        src={
                          item.variant?.product?.name ? 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=200&q=80' : 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=200&q=80'
                        }
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold text-stone-900 text-sm">{item.productName}</h4>
                      <p className="text-xs text-stone-500">
                        Color: {item.variantColor} | Fabric: {item.variantFabric} | Size: {item.variantSize}
                      </p>
                      <p className="text-xs font-mono text-stone-400">SKU: {item.sku}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-sm text-stone-900">
                      Rs. {item.price.toLocaleString()} x {item.quantity}
                    </p>
                    <p className="text-xs font-semibold text-stone-600">
                      = Rs. {item.total.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-stone-200 pt-4 space-y-1.5 text-sm text-stone-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs. {order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span>{order.shippingFee === 0 ? 'FREE' : `Rs. ${order.shippingFee}`}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>- Rs. {order.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-stone-900 pt-2 border-t border-stone-200">
                <span>Total Amount Payable (COD)</span>
                <span>Rs. {order.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Shipping & Customer Details */}
          <div className="bg-white rounded-lg border border-stone-200 shadow-sm p-6 space-y-4">
            <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-stone-700" />
              <span>Customer & Delivery Address</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-stone-800">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-stone-400" />
                  <span className="font-semibold">{order.customerName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-stone-400" />
                  <span>{order.customerPhone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-stone-400" />
                  <span>{order.customerEmail}</span>
                </div>
              </div>

              <div className="p-3 bg-stone-50 rounded border border-stone-200 space-y-1 text-xs">
                <p className="font-semibold text-stone-900">{address.address || order.shippingAddress}</p>
                <p className="text-stone-600">Area: {address.area}</p>
                <p className="text-stone-600">City: {address.city}, Province: {address.province}</p>
                {address.postalCode && <p className="text-stone-500">Postal Code: {address.postalCode}</p>}
              </div>
            </div>

            {order.orderNotes && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
                <span className="font-bold">Customer Order Notes:</span> "{order.orderNotes}"
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Status Control, Courier Shipment & Timeline (1 col) */}
        <div className="space-y-6">
          <OrderStatusControl orderId={order.id} currentStatus={order.orderStatus as any} />

          <AdminShipmentControl
            orderId={order.id}
            orderNumber={order.orderNumber}
            customerPhone={order.customerPhone}
            shipments={order.shipments}
            courierConfigs={courierConfigs}
          />

          {/* Status History Timeline */}
          <div className="bg-white rounded-lg border border-stone-200 shadow-sm p-6 space-y-4">
            <h3 className="font-serif font-bold text-stone-900 text-base border-b border-stone-100 pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-stone-700" />
              <span>Status History Trail</span>
            </h3>

            <div className="space-y-3">
              {order.statusHistory.map((hist) => (
                <div key={hist.id} className="relative pl-4 border-l-2 border-amber-400 space-y-0.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-stone-900">{hist.status}</span>
                    <span className="text-[10px] text-stone-400">{new Date(hist.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-stone-600">{hist.note}</p>
                  <p className="text-[10px] text-stone-400">By: {hist.createdBy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
