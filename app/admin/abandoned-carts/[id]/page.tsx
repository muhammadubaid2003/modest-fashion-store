import { getAdminSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import AbandonedCartActions from '@/components/admin/AbandonedCartActions';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Clock, Mail, MessageCircle, Package, User } from 'lucide-react';

interface AbandonedCartDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminAbandonedCartDetailsPage({ params }: AbandonedCartDetailsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { id } = await params;

  const cart = await prisma.abandonedCart.findUnique({
    where: { id },
    include: {
      customer: true,
      convertedOrder: true,
      recoveryAttempts: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!cart) notFound();

  const items = JSON.parse(cart.cartDataJson || '[]');
  const itemsSummary = items
    .map((i: any) => `• ${i.productName} (${i.color}) x ${i.quantity}`)
    .join('\n');

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center border-b border-stone-200 pb-4">
        <div>
          <Link
            href="/admin/abandoned-carts"
            className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1 mb-1 font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Abandoned Carts
          </Link>
          <h1 className="text-2xl font-bold font-serif text-stone-900">
            Abandoned Cart #{cart.id.slice(0, 8)}
          </h1>
        </div>

        <span
          className={`px-3 py-1 rounded text-xs font-bold ${
            cart.recoveryStatus === 'CONVERTED'
              ? 'bg-emerald-100 text-emerald-800'
              : cart.recoveryStatus === 'RECOVERY_SENT'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-amber-100 text-amber-900'
          }`}
        >
          {cart.recoveryStatus}
        </span>
      </div>

      {cart.convertedOrder && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold rounded flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            <span>This cart was successfully recovered into Order #{cart.convertedOrder.orderNumber}!</span>
          </div>
          <Link
            href={`/admin/orders/${cart.convertedOrder.id}`}
            className="px-3 py-1 bg-emerald-800 text-white rounded text-xs font-bold hover:bg-emerald-900"
          >
            VIEW CONVERTED ORDER &rarr;
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Contents & Breakdown (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-stone-700" />
              <span>Cart Products ({cart.itemCount} items)</span>
            </h3>

            <div className="divide-y divide-stone-100">
              {items.map((item: any, idx: number) => (
                <div key={idx} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-stone-100 rounded overflow-hidden flex-shrink-0 border border-stone-200">
                      <img
                        src={item.productImage || 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=200&q=80'}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-stone-900">{item.productName}</h4>
                      <p className="text-xs text-stone-500">
                        Color: {item.color} | Fabric: {item.fabric} | SKU: {item.sku}
                      </p>
                      <p className="text-xs text-stone-600">Quantity: {item.quantity}</p>
                    </div>
                  </div>

                  <span className="font-bold text-sm text-stone-900">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-100 pt-4 space-y-2 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-bold text-stone-900">Rs. {cart.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="font-bold text-stone-900">Rs. {cart.shipping.toLocaleString()}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-serif font-bold text-base text-stone-900">
                <span>Total Abandoned Value</span>
                <span>Rs. {cart.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Recovery History Log */}
          <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-stone-700" />
              <span>Recovery Attempt History ({cart.recoveryAttempts.length})</span>
            </h3>

            {cart.recoveryAttempts.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No recovery attempts dispatched yet.</p>
            ) : (
              <div className="space-y-3">
                {cart.recoveryAttempts.map((att) => (
                  <div key={att.id} className="p-3 bg-stone-50 border border-stone-200 rounded text-xs space-y-1">
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>Channel: {att.channel}</span>
                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">
                        {att.status}
                      </span>
                    </div>
                    <p className="text-stone-600">Recipient: {att.recipient}</p>
                    <p className="text-stone-400 text-[10px]">
                      {new Date(att.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Customer Info & Recovery Controls (1 Col) */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-3 text-xs">
            <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-stone-700" />
              <span>Customer Details</span>
            </h3>

            <p><span className="font-semibold text-stone-900">Name:</span> {cart.customerName || 'Guest'}</p>
            <p><span className="font-semibold text-stone-900">Email:</span> {cart.email || 'Not provided'}</p>
            <p><span className="font-semibold text-stone-900">Phone:</span> {cart.phone || 'Not provided'}</p>
            <p><span className="font-semibold text-stone-900">Checkout Started:</span> {new Date(cart.checkoutStartedAt).toLocaleString()}</p>
            <p><span className="font-semibold text-stone-900">Last Activity:</span> {new Date(cart.lastActivityAt).toLocaleString()}</p>
          </div>

          <AbandonedCartActions
            cartId={cart.id}
            customerName={cart.customerName}
            phone={cart.phone}
            email={cart.email}
            total={cart.total}
            itemsSummary={itemsSummary}
            secureToken={cart.secureToken}
            currentStatus={cart.recoveryStatus}
          />
        </div>
      </div>
    </div>
  );
}
