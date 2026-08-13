import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import AdminReturnControl from '@/components/admin/AdminReturnControl';

export default async function AdminReturnsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const returns = await prisma.returnRequest.findMany({
    include: {
      order: { include: { items: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Returns & Exchange Requests</h1>
        <p className="text-sm text-stone-500">Manage customer exchange requests and select return-to-stock or damaged write-off</p>
      </div>

      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4 text-right">Process Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    No return or exchange requests submitted.
                  </td>
                </tr>
              ) : (
                returns.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 font-bold text-stone-900">{r.order.orderNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{r.order.customerName}</p>
                      <p className="text-xs text-stone-500">{r.order.customerPhone}</p>
                    </td>
                    <td className="py-3 px-4 font-semibold">{r.reason}</td>
                    <td className="py-3 px-4 text-xs text-stone-600 max-w-xs">{r.details || '-'}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <AdminReturnControl returnId={r.id} currentStatus={r.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
