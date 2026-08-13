import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import {
  ShoppingBag,
  DollarSign,
  Package,
  Users,
  AlertTriangle,
  XCircle,
  ArrowRight,
  TrendingUp,
  Clock,
  Crown,
  Sparkles,
} from 'lucide-react';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  // Real Database Queries
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    todaysOrdersCount,
    totalOrdersCount,
    revenueResult,
    productsCount,
    customersCount,
    variants,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count({
      where: { createdAt: { gte: todayStart } },
    }),
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { orderStatus: { notIn: ['CANCELLED', 'REFUNDED'] } },
    }),
    prisma.product.count({ where: { status: 'ACTIVE' } }),
    prisma.customer.count(),
    prisma.productVariant.findMany({
      include: { product: true },
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const totalRevenue = revenueResult._sum.totalAmount || 0;

  // Inventory stats calculated directly from database variants
  const lowStockVariants = variants.filter(
    (v) => v.stockQuantity > 0 && v.stockQuantity <= v.lowStockThreshold
  );
  const outOfStockVariants = variants.filter((v) => v.stockQuantity === 0);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8C8CD] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-[0.25em] font-extrabold text-[#D4AF37] bg-[#F5E5E8] px-3 py-0.5 rounded-full border border-[#E8C8CD]">
              ADMIN ATELIER
            </span>
          </div>
          <h1 className="text-3xl font-bold font-serif text-[#7A1C2E] pt-1">Dashboard Overview</h1>
          <p className="text-sm text-[#6B7270] font-medium">
            Welcome back, <span className="font-extrabold text-[#7A1C2E]">{session.name}</span>. Here is today's business snapshot.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="px-5 py-2.5 bg-[#7A1C2E] text-[#F4E2B2] hover:bg-[#5F1321] rounded-xs text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 shadow-md border border-[#D4AF37]"
          >
            <Package className="w-4 h-4 text-[#D4AF37]" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Today's Orders */}
        <div className="bg-white p-6 rounded-xs border-2 border-[#E8C8CD] shadow-xs flex items-center justify-between royal-hover-glow">
          <div>
            <p className="text-xs uppercase tracking-wider font-extrabold text-[#7A1C2E] mb-1">Today's Orders</p>
            <h3 className="text-2xl font-extrabold text-[#1C2421]">{todaysOrdersCount}</h3>
            <p className="text-xs text-[#6B7270] mt-1 flex items-center gap-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-[#7A1C2E]" /> Since 12:00 AM
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#F5E5E8] text-[#7A1C2E] flex items-center justify-center border border-[#E8C8CD]">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-xs border-2 border-[#E8C8CD] shadow-xs flex items-center justify-between royal-hover-glow">
          <div>
            <p className="text-xs uppercase tracking-wider font-extrabold text-[#7A1C2E] mb-1">Total Revenue</p>
            <h3 className="text-2xl font-extrabold text-[#7A1C2E]">Rs. {totalRevenue.toLocaleString()}</h3>
            <p className="text-xs text-[#6B7270] mt-1 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-[#7A1C2E]" /> Verified Sales
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#F5E5E8] text-[#7A1C2E] flex items-center justify-center border border-[#E8C8CD]">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Active Products */}
        <div className="bg-white p-6 rounded-xs border-2 border-[#E8C8CD] shadow-xs flex items-center justify-between royal-hover-glow">
          <div>
            <p className="text-xs uppercase tracking-wider font-extrabold text-[#7A1C2E] mb-1">Active Catalog</p>
            <h3 className="text-2xl font-extrabold text-[#1C2421]">{productsCount} Products</h3>
            <p className="text-xs text-[#6B7270] mt-1 flex items-center gap-1 font-medium">
              <Package className="w-3.5 h-3.5 text-[#7A1C2E]" /> Active Online
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#F5E5E8] text-[#7A1C2E] flex items-center justify-center border border-[#E8C8CD]">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Registered Customers */}
        <div className="bg-white p-6 rounded-xs border-2 border-[#E8C8CD] shadow-xs flex items-center justify-between royal-hover-glow">
          <div>
            <p className="text-xs uppercase tracking-wider font-extrabold text-[#7A1C2E] mb-1">Patron Community</p>
            <h3 className="text-2xl font-extrabold text-[#1C2421]">{customersCount} Accounts</h3>
            <p className="text-xs text-[#6B7270] mt-1 flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 text-[#7A1C2E]" /> Registered
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#F5E5E8] text-[#7A1C2E] flex items-center justify-center border border-[#E8C8CD]">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Inventory Warnings Banner */}
      {(lowStockVariants.length > 0 || outOfStockVariants.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {lowStockVariants.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 p-5 rounded-xs flex items-start gap-4 shadow-xs">
              <AlertTriangle className="w-6 h-6 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-amber-900">
                  Low Stock Alert ({lowStockVariants.length} items)
                </h4>
                <p className="text-xs text-amber-800 mt-1 font-medium">
                  Some variants are below threshold. Reorder soon to prevent stockouts.
                </p>
                <Link
                  href="/admin/inventory"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 uppercase tracking-wider hover:underline mt-2"
                >
                  View Inventory &rarr;
                </Link>
              </div>
            </div>
          )}

          {outOfStockVariants.length > 0 && (
            <div className="bg-rose-50 border border-rose-300 p-5 rounded-xs flex items-start gap-4 shadow-xs">
              <XCircle className="w-6 h-6 text-rose-700 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-rose-900">
                  Out of Stock ({outOfStockVariants.length} items)
                </h4>
                <p className="text-xs text-rose-800 mt-1 font-medium">
                  Products are unavailable for purchase. Adjust stock quantities.
                </p>
                <Link
                  href="/admin/inventory"
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-900 uppercase tracking-wider hover:underline mt-2"
                >
                  Restock Items &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Orders Table Section */}
      <div className="bg-white rounded-xs border-2 border-[#E8C8CD] shadow-xs space-y-4 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#E8C8CD] pb-4">
          <div>
            <h3 className="font-serif font-bold text-xl text-[#7A1C2E]">Recent Orders</h3>
            <p className="text-xs text-[#6B7270] font-medium">Latest customer transactions from across Pakistan</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-extrabold uppercase tracking-widest text-[#7A1C2E] hover:underline flex items-center gap-1"
          >
            <span>View All Orders ({totalOrdersCount})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#6B7270] font-medium">No orders recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#F5E5E8] text-[#7A1C2E] uppercase text-[10px] font-extrabold tracking-wider border-b border-[#E8C8CD]">
                <tr>
                  <th className="py-3 px-4">Order Code</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8C8CD]">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#7A1C2E]">{ord.orderNumber}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#1C2421]">{ord.customerName}</td>
                    <td className="py-3.5 px-4 text-[#6B7270] font-mono text-[11px]">{ord.customerPhone}</td>
                    <td className="py-3.5 px-4 font-bold text-[#7A1C2E]">Rs. {ord.totalAmount.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-[#6B7270] font-bold text-[10px] uppercase">{ord.paymentMethod}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase tracking-wider bg-[#F5E5E8] text-[#7A1C2E] border border-[#E8C8CD]">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7270] font-medium">
                      {new Date(ord.createdAt).toLocaleDateString('en-PK', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-[11px] font-extrabold text-[#7A1C2E] hover:underline uppercase tracking-wider"
                      >
                        Manage &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
