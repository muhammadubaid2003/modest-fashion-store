import { getCustomerSession } from '@/lib/customerAuth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import Link from 'next/link';
import { customerLogoutAction } from '@/actions/customerAuthActions';
import { User, Package, RefreshCw, LogOut, ArrowRight, MapPin } from 'lucide-react';

export default async function CustomerAccountPage() {
  const session = await getCustomerSession();
  if (!session) redirect('/account/login');

  const [customer, orders, returnRequests] = await Promise.all([
    prisma.customer.findUnique({
      where: { id: session.id },
      include: { addresses: true },
    }),
    prisma.order.findMany({
      where: { customerId: session.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.returnRequest.findMany({
      where: { customerId: session.id },
      include: { order: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 w-full">
        {/* Account Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#EFECE6] pb-6 gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Welcome, {session.name}</h1>
            <p className="text-xs text-[#8C8275]">{session.email} | {session.phone}</p>
          </div>

          <form action={customerLogoutAction}>
            <button
              type="submit"
              className="px-4 py-2 border border-[#1A1918] text-[#1A1918] text-xs font-semibold uppercase tracking-wider hover:bg-[#1A1918] hover:text-[#FCFBF7] transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </form>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order History (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-xl text-[#1A1918] border-b border-[#EFECE6] pb-3 flex items-center gap-2">
                <Package className="w-5 h-5 text-[#8C8275]" />
                <span>Your Order History ({orders.length})</span>
              </h2>

              {orders.length === 0 ? (
                <p className="text-sm text-[#8C8275] py-6 text-center">You haven't placed any orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="p-4 bg-[#F7F4EE] border border-[#EFECE6] rounded-sm space-y-3">
                      <div className="flex justify-between items-start text-xs">
                        <div>
                          <span className="font-bold text-sm text-[#1A1918]">{ord.orderNumber}</span>
                          <span className="text-[#8C8275] block">{new Date(ord.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-sm text-[#1A1918]">Rs. {ord.totalAmount.toLocaleString()}</span>
                          <span className="block font-bold text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded mt-0.5">
                            {ord.orderStatus}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-[#5C5245] space-y-1">
                        {ord.items.map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <span>
                              {item.productName} ({item.variantColor}) x {item.quantity}
                            </span>
                            <span>Rs. {item.total.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-3 pt-2 border-t border-[#EFECE6]">
                        <Link
                          href={`/track-order?orderNumber=${ord.orderNumber}&phone=${encodeURIComponent(ord.customerPhone)}`}
                          className="text-xs font-semibold text-[#1A1918] hover:underline flex items-center gap-1"
                        >
                          <span>Track Delivery</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Return & Exchange Requests History */}
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-[#EFECE6] pb-3">
                <h2 className="font-serif font-bold text-lg text-[#1A1918] flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#8C8275]" />
                  <span>Return & Exchange Requests ({returnRequests.length})</span>
                </h2>
                <Link
                  href="/account/returns/new"
                  className="text-xs font-bold text-[#1A1918] hover:underline"
                >
                  + Request Return
                </Link>
              </div>

              {returnRequests.length === 0 ? (
                <p className="text-xs text-[#8C8275] py-4 text-center">No active return requests.</p>
              ) : (
                <div className="space-y-3">
                  {returnRequests.map((r) => (
                    <div key={r.id} className="p-3 bg-[#F7F4EE] border border-[#EFECE6] rounded text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>Order: {r.order.orderNumber}</span>
                        <span className="bg-stone-200 px-2 py-0.5 rounded text-[10px]">{r.status}</span>
                      </div>
                      <p className="text-[#5C5245]">Reason: {r.reason}</p>
                      {r.adminNotes && <p className="text-amber-900 font-semibold">Admin Note: {r.adminNotes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Saved Profile & Address (1 Col) */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-[#8C8275]" />
                <span>Account Info</span>
              </h2>

              <div className="text-xs space-y-2 text-[#5C5245]">
                <p><span className="font-semibold text-[#1A1918]">Name:</span> {customer?.name}</p>
                <p><span className="font-semibold text-[#1A1918]">Email:</span> {customer?.email}</p>
                <p><span className="font-semibold text-[#1A1918]">Phone:</span> {customer?.phone}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#8C8275]" />
                <span>Default Address</span>
              </h2>

              <p className="text-xs text-[#8C8275]">
                Addresses are automatically saved when you place an order.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
