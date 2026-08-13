import { getAdminSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getOrCreateInvoiceAction } from '@/actions/invoiceActions';
import PrintButton from '@/components/admin/PrintButton';

interface InvoicePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminOrderInvoicePage({ params }: InvoicePageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { variant: { include: { product: true } } } },
      invoice: true,
    },
  });

  if (!order) notFound();

  // Get or create stable invoice number
  const invRes = await getOrCreateInvoiceAction(order.id);
  const invoiceNumber = invRes.invoice?.invoiceNumber || `INV-2026-${order.orderNumber.replace(/[^0-9]/g, '')}`;

  const storeNameSetting = await prisma.setting.findUnique({ where: { key: 'store_name' } });
  const storePhoneSetting = await prisma.setting.findUnique({ where: { key: 'whatsapp_number' } });
  const storeName = storeNameSetting?.value || 'HAYAH Modest Wear';
  const storePhone = storePhoneSetting?.value || '+92 300 1234567';

  const address = JSON.parse(order.shippingAddress || '{}');

  return (
    <div className="min-h-screen bg-white text-stone-900 p-8 max-w-4xl mx-auto font-sans print:p-0 print:max-w-none">
      {/* Print Controls Header (Hidden during printing) */}
      <div className="print:hidden mb-6 flex justify-between items-center bg-stone-100 p-4 rounded-lg border border-stone-200">
        <div>
          <h2 className="font-serif font-bold text-stone-900">Official Tax Invoice</h2>
          <p className="text-xs text-stone-500">Invoice Number: {invoiceNumber}</p>
        </div>
        <PrintButton label="Print Invoice" />
      </div>

      {/* Printable Invoice Document */}
      <div className="border border-stone-300 p-8 space-y-8 print:border-none print:p-0">
        {/* Header Bar */}
        <div className="flex justify-between items-start border-b border-stone-300 pb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-widest uppercase text-stone-900">{storeName}</h1>
            <p className="text-xs uppercase tracking-widest text-stone-500">Modest Couture & Premium Wear</p>
            <p className="text-xs text-stone-600 mt-2">
              WhatsApp Support: {storePhone}<br />
              Email: support@hayah.pk<br />
              Website: www.hayah.pk
            </p>
          </div>

          <div className="text-right space-y-1">
            <h2 className="font-serif text-2xl font-bold uppercase text-stone-900">INVOICE</h2>
            <p className="font-mono text-sm font-bold text-stone-800">{invoiceNumber}</p>
            <p className="text-xs text-stone-600">Order Reference: <strong>{order.orderNumber}</strong></p>
            <p className="text-xs text-stone-600">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Customer & Shipping Details */}
        <div className="grid grid-cols-2 gap-8 text-xs">
          <div className="space-y-1 border-r border-stone-200 pr-4">
            <h3 className="font-bold uppercase tracking-wider text-stone-700 border-b border-stone-200 pb-1">Billed To</h3>
            <p className="font-bold text-sm text-stone-900">{order.customerName}</p>
            <p>Phone: {order.customerPhone}</p>
            <p>Email: {order.customerEmail}</p>
          </div>

          <div className="space-y-1">
            <h3 className="font-bold uppercase tracking-wider text-stone-700 border-b border-stone-200 pb-1">Shipping Destination</h3>
            <p className="font-bold text-stone-900">{address.fullName || order.customerName}</p>
            <p>{address.address}</p>
            <p>{address.area}, {address.city}, {address.province}</p>
            {address.postalCode && <p>Postal Code: {address.postalCode}</p>}
          </div>
        </div>

        {/* Line Items Table */}
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-y border-stone-300 bg-stone-100 text-stone-700 font-bold uppercase">
              <th className="py-2.5 px-3">Item / Description</th>
              <th className="py-2.5 px-3">SKU</th>
              <th className="py-2.5 px-3">Variant Specs</th>
              <th className="py-2.5 px-3 text-center">Qty</th>
              <th className="py-2.5 px-3 text-right">Unit Price</th>
              <th className="py-2.5 px-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 px-3 font-semibold text-stone-900">{item.productName}</td>
                <td className="py-3 px-3 font-mono text-stone-600">{item.sku}</td>
                <td className="py-3 px-3 text-stone-600">
                  Color: {item.variantColor} | Fabric: {item.variantFabric}
                </td>
                <td className="py-3 px-3 text-center font-bold">{item.quantity}</td>
                <td className="py-3 px-3 text-right">Rs. {item.price.toLocaleString()}</td>
                <td className="py-3 px-3 text-right font-bold">Rs. {item.total.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pricing Summary Breakdown */}
        <div className="flex justify-between items-start pt-4 border-t border-stone-300">
          <div className="text-xs space-y-2 max-w-xs">
            <p><span className="font-bold">Payment Method:</span> {order.paymentMethod}</p>
            <p><span className="font-bold">Payment Status:</span> {order.paymentStatus}</p>
            {order.discountCode && <p><span className="font-bold">Discount Code:</span> {order.discountCode}</p>}
          </div>

          <div className="w-64 space-y-2 text-xs text-stone-800">
            <div className="flex justify-between">
              <span>Items Subtotal:</span>
              <span className="font-bold">Rs. {order.subtotal.toLocaleString()}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-stone-600">
                <span>Discount Applied:</span>
                <span>- Rs. {order.discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping Fee:</span>
              <span className="font-bold">Rs. {order.shippingFee.toLocaleString()}</span>
            </div>
            <div className="border-t border-stone-300 pt-2 flex justify-between font-serif font-bold text-base text-stone-900">
              <span>Grand Total:</span>
              <span>Rs. {order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer Policy */}
        <div className="border-t border-stone-300 pt-6 text-[10px] text-stone-500 space-y-1 text-center">
          <p className="font-bold text-stone-700">Thank you for shopping with {storeName}!</p>
          <p>7-Day Inspect & Exchange Policy Applies | Items must be unwashed, unworn, and in original packaging.</p>
        </div>
      </div>
    </div>
  );
}
