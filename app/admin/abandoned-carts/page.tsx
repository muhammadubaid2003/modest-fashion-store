import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getAbandonedCartMetricsAction, checkAndMarkAbandonedCartsAction } from '@/actions/abandonedCartActions';
import Link from 'next/link';
import { ShoppingBag, DollarSign, RefreshCw, CheckCircle, Search, ArrowRight, Eye } from 'lucide-react';

interface AbandonedCartsPageProps {
  searchParams: Promise<{
    q?: string;
    filter?: string;
    page?: string;
  }>;
}

export default async function AdminAbandonedCartsPage({ searchParams }: AbandonedCartsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  // Trigger threshold check
  await checkAndMarkAbandonedCartsAction();

  const { q, filter, page } = await searchParams;
  const pageNum = parseInt(page || '1', 10);
  const pageSize = 15;

  const metrics = await getAbandonedCartMetricsAction();

  // Build Prisma where clause
  const where: any = {};

  if (q && q.trim()) {
    const query = q.trim();
    where.OR = [
      { customerName: { contains: query } },
      { email: { contains: query } },
      { phone: { contains: query } },
      { cartDataJson: { contains: query } },
    ];
  }

  if (filter) {
    const now = new Date();
    if (filter === 'today') {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      where.createdAt = { gte: todayStart };
    } else if (filter === '7days') {
      where.createdAt = { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
    } else if (filter === '30days') {
      where.createdAt = { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
    } else if (filter === 'recovered') {
      where.recoveryStatus = 'CONVERTED';
    } else if (filter === 'not_recovered') {
      where.recoveryStatus = { in: ['ABANDONED', 'RECOVERY_PENDING', 'RECOVERY_SENT'] };
    } else if (filter === 'sent') {
      where.recoveryStatus = 'RECOVERY_SENT';
    } else if (filter === 'converted') {
      where.recoveryStatus = 'CONVERTED';
    } else if (filter === 'expired') {
      where.recoveryStatus = 'EXPIRED';
    }
  }

  const [carts, totalCount] = await Promise.all([
    prisma.abandonedCart.findMany({
      where,
      orderBy: { lastActivityAt: 'desc' },
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
      include: { convertedOrder: true },
    }),
    prisma.abandonedCart.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Abandoned Cart Recovery Center</h1>
        <p className="text-sm text-stone-500">Track uncompleted checkouts, dispatch recovery messages, and analyze recovery revenue</p>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm">
          <p className="text-xs font-semibold uppercase text-stone-500">Abandoned Carts</p>
          <p className="text-2xl font-bold font-serif text-amber-900 mt-1">{metrics.abandonedCarts}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm">
          <p className="text-xs font-semibold uppercase text-stone-500">Abandoned Value</p>
          <p className="text-2xl font-bold font-serif text-stone-900 mt-1">Rs. {metrics.abandonedValue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm">
          <p className="text-xs font-semibold uppercase text-stone-500">Recovered Carts</p>
          <p className="text-2xl font-bold font-serif text-emerald-800 mt-1">{metrics.recoveredCarts}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm">
          <p className="text-xs font-semibold uppercase text-stone-500">Recovered Revenue</p>
          <p className="text-2xl font-bold font-serif text-emerald-900 mt-1">Rs. {metrics.recoveredRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm col-span-2 md:col-span-1">
          <p className="text-xs font-semibold uppercase text-stone-500">Recovery Rate</p>
          <p className="text-2xl font-bold font-serif text-stone-900 mt-1">{metrics.recoveryRate}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm flex flex-col md:flex-row justify-between gap-4 items-center">
        <form method="GET" action="/admin/abandoned-carts" className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={q || ''}
              placeholder="Search name, phone, email, product..."
              className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-900 focus:outline-none"
            />
          </div>
          {filter && <input type="hidden" name="filter" value={filter} />}
          <button type="submit" className="px-4 py-2 bg-stone-900 text-amber-100 text-xs font-semibold uppercase rounded hover:bg-stone-800">
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { label: 'All', val: '' },
            { label: 'Today', val: 'today' },
            { label: '7 Days', val: '7days' },
            { label: '30 Days', val: '30days' },
            { label: 'Sent', val: 'sent' },
            { label: 'Converted', val: 'converted' },
            { label: 'Expired', val: 'expired' },
          ].map((f) => (
            <Link
              key={f.val}
              href={`/admin/abandoned-carts?filter=${f.val}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                (filter || '') === f.val
                  ? 'bg-stone-900 text-amber-100'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Cart Items</th>
                <th className="py-3 px-4">Cart Value</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Attempts</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {carts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-stone-500">
                    No abandoned carts found matching criteria.
                  </td>
                </tr>
              ) : (
                carts.map((cart) => {
                  const items = JSON.parse(cart.cartDataJson || '[]');
                  return (
                    <tr key={cart.id} className="hover:bg-stone-50">
                      <td className="py-3 px-4 font-semibold text-stone-900">
                        {cart.customerName || 'Guest Checkout'}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <p className="font-semibold">{cart.phone || 'No phone'}</p>
                        <p className="text-stone-500">{cart.email || 'No email'}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span className="font-bold">{cart.itemCount} items</span>
                        <p className="text-stone-500 truncate max-w-xs">
                          {items.map((i: any) => `${i.productName} (${i.color})`).join(', ')}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-bold text-stone-900">
                        Rs. {cart.total.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">
                        {new Date(cart.lastActivityAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                            cart.recoveryStatus === 'CONVERTED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : cart.recoveryStatus === 'RECOVERY_SENT'
                              ? 'bg-blue-100 text-blue-800'
                              : cart.recoveryStatus === 'ABANDONED'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {cart.recoveryStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-xs">
                        {cart.recoveryAttemptsCount} sent
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/abandoned-carts/${cart.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 text-amber-100 text-xs font-semibold rounded hover:bg-stone-800 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View & Recover</span>
                        </Link>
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
