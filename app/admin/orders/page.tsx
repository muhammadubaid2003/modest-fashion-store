import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import CsvExportModal from '@/components/admin/CsvExportModal';
import { Search, ShoppingBag, Eye, Phone, MessageSquare } from 'lucide-react';

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { q, status } = await searchParams;

  const whereClause: any = {};
  if (q) {
    whereClause.OR = [
      { orderNumber: { contains: q } },
      { customerName: { contains: q } },
      { customerPhone: { contains: q } },
      { customerEmail: { contains: q } },
    ];
  }
  if (status) {
    whereClause.orderStatus = status;
  }

  const orders = await prisma.order.findMany({
    where: whereClause,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  const storeNameSetting = await prisma.setting.findUnique({ where: { key: 'store_name' } });
  const storeName = storeNameSetting?.value || 'HAYAH Modest Fashion';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-stone-900">Orders Management</h1>
          <p className="text-sm text-stone-500">View, fulfill, track shipments, and export customer orders</p>
        </div>

        <CsvExportModal />
      </div>

      {/* Filter / Search */}
      <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        <form className="flex-1 w-full flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search by Order # (ORD-1057), Name, or Phone..."
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-md text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <select
            name="status"
            defaultValue={status || ''}
            className="py-2 px-3 bg-stone-50 border border-stone-200 rounded-md text-sm text-stone-700"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="AWAITING_CONFIRMATION">AWAITING_CONFIRMATION</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="PACKED">PACKED</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="RETURNED">RETURNED</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-medium rounded-md"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wider">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Items Qty</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Quick Contact / View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-stone-500">
                    No orders found matching filters.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const cleanPhone = ord.customerPhone.replace(/[^0-9]/g, '');
                  const waMessage = encodeURIComponent(
                    `Assalamu Alaikum ${ord.customerName},\n\nWe are contacting you regarding your order ${ord.orderNumber} from ${storeName}.`
                  );
                  const waUrl = `https://wa.me/${cleanPhone.startsWith('92') ? cleanPhone : '92' + cleanPhone.replace(/^0/, '')}?text=${waMessage}`;

                  return (
                    <tr key={ord.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-4 font-bold text-stone-900">
                        <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                          {ord.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4 font-medium">{ord.customerName}</td>
                      <td className="py-3 px-4 font-mono text-xs text-stone-600">{ord.customerPhone}</td>
                      <td className="py-3 px-4 font-semibold">
                        {ord.items.reduce((acc, item) => acc + item.quantity, 0)} items
                      </td>
                      <td className="py-3 px-4 font-bold">Rs. {ord.totalAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-xs font-semibold text-stone-600">{ord.paymentMethod}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            ord.orderStatus === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.orderStatus === 'CANCELLED'
                              ? 'bg-red-100 text-red-800'
                              : ord.orderStatus === 'SHIPPED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`tel:${ord.customerPhone}`}
                            className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded"
                            title="CALL CUSTOMER"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded"
                            title="WHATSAPP CUSTOMER"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                          <Link
                            href={`/admin/orders/${ord.id}`}
                            className="p-1.5 bg-stone-900 text-amber-100 hover:bg-stone-800 rounded text-xs font-semibold px-2 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
