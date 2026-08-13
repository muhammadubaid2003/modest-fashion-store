import { prisma } from '@/lib/prisma';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import Link from 'next/link';
import { CheckCircle2, Package, MapPin, Truck, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string }>;
}) {
  const { orderNumber } = await searchParams;

  if (!orderNumber) notFound();

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.trim().toUpperCase() },
    include: { items: true },
  });

  if (!order) notFound();

  const address = JSON.parse(order.shippingAddress || '{}');

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 w-full">
        {/* Success Card */}
        <div className="bg-white p-8 rounded-sm border border-[#EFECE6] text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Thank you for your order!</h1>
          <p className="text-sm text-[#5C5245]">
            We have received your Cash on Delivery order. A confirmation SMS/Email has been dispatched.
          </p>

          <div className="inline-block bg-[#F7F4EE] border border-[#EFECE6] px-6 py-2.5 rounded-sm">
            <span className="text-xs uppercase tracking-widest text-[#8C8275] block">Order Number</span>
            <span className="font-mono text-xl font-bold text-[#1A1918]">{order.orderNumber}</span>
          </div>

          <div className="pt-2">
            <Link
              href={`/track-order?orderNumber=${order.orderNumber}&phone=${encodeURIComponent(order.customerPhone)}`}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1A1918] text-[#FCFBF7] text-xs font-semibold uppercase tracking-widest hover:bg-[#5C5245]"
            >
              <span>TRACK ORDER STATUS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Order Details Breakdown */}
        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[#EFECE6] space-y-6">
          <h2 className="font-serif font-bold text-xl text-[#1A1918] border-b border-[#EFECE6] pb-4">Order Summary</h2>

          {/* Items Table */}
          <div className="divide-y divide-[#EFECE6]">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold text-[#1A1918]">{item.productName}</p>
                  <p className="text-xs text-[#8C8275]">
                    Color: {item.variantColor} | Fabric: {item.variantFabric} | Size: {item.variantSize}
                  </p>
                  <p className="text-xs text-[#8C8275]">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-[#1A1918]">Rs. {item.total.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-[#EFECE6] pt-4 space-y-2 text-sm text-[#5C5245]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>Rs. {order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Charge</span>
              <span>{order.shippingFee === 0 ? 'FREE' : `Rs. ${order.shippingFee}`}</span>
            </div>
            <div className="flex justify-between font-serif font-bold text-lg text-[#1A1918] border-t border-[#EFECE6] pt-3">
              <span>Total Payable (COD)</span>
              <span>Rs. {order.totalAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Delivery & Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EFECE6] text-xs text-[#5C5245]">
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-[#1A1918] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#8C8275]" /> Shipping Address
              </h3>
              <p className="font-semibold text-[#1A1918]">{order.customerName}</p>
              <p>{address.address}</p>
              <p>{address.area}, {address.city}, {address.province}</p>
              <p>Phone: {order.customerPhone}</p>
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-sm text-[#1A1918] flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#8C8275]" /> Payment & Delivery Status
              </h3>
              <p><span className="font-semibold text-[#1A1918]">Payment Method:</span> {order.paymentMethod}</p>
              <p><span className="font-semibold text-[#1A1918]">Current Order Status:</span> <span className="font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">{order.orderStatus}</span></p>
              <p className="text-[#8C8275]">Expected nationwide delivery within 2-4 business days.</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
