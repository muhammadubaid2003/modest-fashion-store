import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import InventoryTable from '@/components/admin/InventoryTable';

export default async function AdminInventoryPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const [variants, movements] = await Promise.all([
    prisma.productVariant.findMany({
      include: { product: true },
      orderBy: [{ stockQuantity: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.inventoryMovement.findMany({
      take: 10,
      include: {
        variant: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Inventory & Stock Control</h1>
        <p className="text-sm text-stone-500">Monitor stock levels, set low-stock thresholds, and log inventory movements</p>
      </div>

      <InventoryTable variants={variants} />

      {/* Audit Log Trail */}
      <div className="bg-white rounded-lg border border-stone-200 shadow-sm p-6 space-y-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3">
          Recent Inventory Movement Log
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 font-semibold text-stone-500 uppercase">
                <th className="py-2.5 px-3">Date/Time</th>
                <th className="py-2.5 px-3">Product / Variant</th>
                <th className="py-2.5 px-3">Prev Qty</th>
                <th className="py-2.5 px-3">Change</th>
                <th className="py-2.5 px-3">New Qty</th>
                <th className="py-2.5 px-3">Reason</th>
                <th className="py-2.5 px-3">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {movements.map((m) => (
                <tr key={m.id} className="hover:bg-stone-50">
                  <td className="py-2.5 px-3 text-stone-500 font-mono">
                    {new Date(m.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-semibold">
                    {m.variant.product.name} ({m.variant.color})
                  </td>
                  <td className="py-2.5 px-3">{m.previousQuantity}</td>
                  <td className={`py-2.5 px-3 font-bold ${m.change > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {m.change > 0 ? `+${m.change}` : m.change}
                  </td>
                  <td className="py-2.5 px-3 font-bold">{m.newQuantity}</td>
                  <td className="py-2.5 px-3 font-semibold">{m.reason}</td>
                  <td className="py-2.5 px-3 text-stone-500">{m.note || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
