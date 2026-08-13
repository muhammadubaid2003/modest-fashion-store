import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import DiscountForm from '@/components/admin/DiscountForm';
import ToggleDiscountButton from '@/components/admin/ToggleDiscountButton';

export default async function AdminDiscountsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const discounts = await prisma.discountCode.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Discount & Promo Code Manager</h1>
        <p className="text-sm text-stone-500">Create promotional discount codes for percentage or fixed PKR discounts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <DiscountForm />
        </div>

        <div className="lg:col-span-2 bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden p-6 space-y-4">
          <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3">
            Active & Past Discount Codes ({discounts.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase">
                  <th className="py-2.5 px-3">Code</th>
                  <th className="py-2.5 px-3">Type & Amount</th>
                  <th className="py-2.5 px-3">Min Subtotal</th>
                  <th className="py-2.5 px-3">Times Used</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {discounts.map((d) => (
                  <tr key={d.id} className="hover:bg-stone-50">
                    <td className="py-3 px-3 font-bold font-mono text-stone-900">{d.code}</td>
                    <td className="py-3 px-3">
                      {d.type === 'PERCENTAGE' ? `${d.amount}% OFF` : `Rs. ${d.amount} OFF`}
                    </td>
                    <td className="py-3 px-3">Rs. {d.minSubtotal?.toLocaleString() || 0}</td>
                    <td className="py-3 px-3 font-semibold">{d.timesUsed} uses</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          d.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <ToggleDiscountButton id={d.id} currentStatus={d.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
