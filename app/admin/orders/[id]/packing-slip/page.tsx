import { getAdminSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import PrintButton from '@/components/admin/PrintButton';

interface PackingSlipPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminOrderPackingSlipPage({ params }: PackingSlipPageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });

  if (!order) notFound();

  const storeNameSetting = await prisma.setting.findUnique({ where: { key: 'store_name' } });
  const storeName = storeNameSetting?.value || 'HAYAH Modest Wear';

  const address = JSON.parse(order.shippingAddress || '{}');
  const isCOD = order.paymentMethod === 'COD';

  return (
    <div className="min-h-screen bg-white text-stone-900 p-8 max-w-4xl mx-auto font-sans print:p-0 print:max-w-none">
      {/* Print Controls Header (Hidden during printing) */}
      <div className="print:hidden mb-6 flex justify-between items-center bg-stone-100 p-4 rounded-lg border border-stone-200">
        <div>
          <h2 className="font-serif font-bold text-stone-900">Warehouse Packing Slip</h2>
          <p className="text-xs text-stone-500">Order: {order.orderNumber}</p>
        </div>
        <PrintButton label="Print Packing Slip" />
      </div>

      {/* Printable Document */}
      <div className="border border-stone-300 p-8 space-y-8 print:border-none print:p-0">
        {/* Header Bar */}
        <div className="flex justify-between items-start border-b border-stone-300 pb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-widest uppercase text-stone-900">{storeName}</h1>
            <p className="text-xs uppercase tracking-widest text-stone-500">Warehouse Fulfillment Slip</p>
          </div>

          <div className="text-right space-y-1">
            <h2 className="font-serif text-2xl font-bold uppercase text-stone-900">PACKING SLIP</h2>
            <p className="font-mono text-sm font-bold text-stone-800">Order #{order.orderNumber}</p>
            <p className="text-xs text-stone-600">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* COD Notice Box */}
        {isCOD ? (
          <div className="p-4 bg-stone-100 border-2 border-stone-900 text-stone-900 rounded-none flex justify-between items-center">
            <div>
              <span className="font-bold text-sm uppercase tracking-widest block">CASH ON DELIVERY (COD)</span>
              <span className="text-xs text-stone-700">Collect payment from customer upon package delivery.</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-stone-600 uppercase font-semibold block">Amount To Collect</span>
              <span className="font-serif text-2xl font-bold">Rs. {order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-stone-100 border border-stone-300 text-stone-800 text-xs font-bold uppercase tracking-wider">
            PREPAID ORDER — DO NOT COLLECT CASH ON DELIVERY
          </div>
        )}

        {/* Delivery Address */}
        <div className="bg-stone-50 p-4 border border-stone-200 space-y-1 text-xs">
          <h3 className="font-bold uppercase tracking-wider text-stone-700 border-b border-stone-200 pb-1 mb-2">
            Delivery Recipient & Address
          </h3>
          <p className="font-bold text-sm text-stone-900">{address.fullName || order.customerName}</p>
          <p className="font-semibold text-stone-800">Phone: {order.customerPhone}</p>
          <p>{address.address}</p>
          <p>{address.area}, {address.city}, {address.province} {address.postalCode ? `- ${address.postalCode}` : ''}</p>
          {order.orderNotes && (
            <p className="pt-2 text-stone-700 italic border-t border-stone-200 mt-2">
              Customer Note: "{order.orderNotes}"
            </p>
          )}
        </div>

        {/* Packing Items Checkbox Table */}
        <div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-stone-700 mb-2">
            Packing Verification Checklist ({order.items.length} items)
          </h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-y border-stone-300 bg-stone-100 text-stone-700 font-bold uppercase">
                <th className="py-2.5 px-3 w-12 text-center">[ Verified ]</th>
                <th className="py-2.5 px-3">Item Name</th>
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Color / Fabric / Size</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-3 text-center font-mono font-bold text-base">
                    [ &nbsp; ]
                  </td>
                  <td className="py-3 px-3 font-semibold text-stone-900">{item.productName}</td>
                  <td className="py-3 px-3 font-mono text-stone-600">{item.sku}</td>
                  <td className="py-3 px-3 text-stone-600">
                    Color: {item.variantColor} | Fabric: {item.variantFabric} | Size: {item.variantSize}
                  </td>
                  <td className="py-3 px-3 text-center font-serif text-lg font-bold text-stone-900">
                    {item.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Warehouse Verification Sign-off */}
        <div className="border-t border-stone-300 pt-8 flex justify-between items-center text-xs text-stone-500">
          <div>
            <p className="font-semibold text-stone-700">Packed By: ___________________</p>
          </div>
          <div>
            <p className="font-semibold text-stone-700">Verified By: ___________________</p>
          </div>
          <div>
            <p className="font-semibold text-stone-700">Dispatch Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
