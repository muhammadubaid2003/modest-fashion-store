'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import { getOrderDetailsAction } from '@/actions/orderActions';
import { Search, CheckCircle2, Clock, Truck, PackageCheck, AlertCircle } from 'lucide-react';

const statusSteps = [
  { key: 'PENDING', label: 'Order Received' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function TrackOrderForm() {
  const searchParams = useSearchParams();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');

  const [order, setOrder] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleTrack(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!orderNumber || !phone) return;

    setError(null);
    setLoading(true);
    setOrder(null);

    const res = await getOrderDetailsAction(orderNumber, phone);

    setLoading(false);
    if (res?.success && res.order) {
      setOrder(res.order);
    } else {
      setError(res?.error || 'Order lookup failed. Please verify your order number and phone number.');
    }
  }

  useEffect(() => {
    if (searchParams.get('orderNumber') && searchParams.get('phone')) {
      handleTrack();
    }
  }, []);

  const currentStepIdx = order
    ? statusSteps.findIndex((s) => s.key === order.orderStatus) !== -1
      ? statusSteps.findIndex((s) => s.key === order.orderStatus)
      : order.orderStatus === 'AWAITING_CONFIRMATION'
      ? 0
      : 0
    : 0;

  return (
    <div className="space-y-8">
      {/* Lookup Form */}
      <form onSubmit={handleTrack} className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
              Order Number *
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. ORD-1057"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] font-mono focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 03001234567"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'Searching...' : 'Track Parcel Status'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-950/10 border border-red-800 text-red-800 rounded-sm text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Timeline Result */}
      {order && (
        <div className="bg-white p-8 rounded-sm border border-[#EFECE6] shadow-sm space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#EFECE6] pb-4 gap-2">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#8C8275]">Tracking Details</span>
              <h2 className="font-serif font-bold text-2xl text-[#1A1918]">{order.orderNumber}</h2>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold uppercase text-[#8C8275] block">Current Status</span>
              <span className="font-bold text-sm bg-amber-100 text-amber-900 px-3 py-1 rounded inline-block">
                {order.orderStatus}
              </span>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="py-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 text-center">
              {statusSteps.map((step, idx) => {
                const isCompleted = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div key={step.key} className="flex flex-col items-center space-y-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCompleted
                          ? 'bg-[#1A1918] text-[#FCFBF7] ring-4 ring-[#F7F4EE]'
                          : 'bg-[#EFECE6] text-[#8C8275]'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        isCurrent ? 'text-[#1A1918] font-bold underline' : 'text-[#8C8275]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Log Trail */}
          <div className="border-t border-[#EFECE6] pt-6 space-y-4">
            <h3 className="font-serif font-bold text-base text-[#1A1918]">Live Tracking History</h3>
            <div className="space-y-3">
              {order.statusHistory.map((hist: any) => (
                <div key={hist.id} className="p-3 bg-[#F7F4EE] border border-[#EFECE6] rounded-sm text-xs space-y-1">
                  <div className="flex justify-between font-bold text-[#1A1918]">
                    <span>{hist.status}</span>
                    <span className="text-[10px] text-[#8C8275]">
                      {new Date(hist.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#5C5245]">{hist.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 w-full">
        <div className="text-center space-y-2 border-b border-[#EFECE6] pb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1918]">Track Your Parcel</h1>
          <p className="text-sm text-[#5C5245]">
            Enter your order number (e.g. ORD-1057) and registered phone number to view live courier status.
          </p>
        </div>

        <Suspense fallback={<div className="text-center py-8 text-xs text-[#8C8275]">Loading tracking portal...</div>}>
          <TrackOrderForm />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
