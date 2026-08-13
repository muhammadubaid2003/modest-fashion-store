'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createReturnRequestAction } from '@/actions/returnActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

export default function NewReturnRequestPage() {
  const router = useRouter();

  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('SIZE_EXCHANGE');
  const [details, setDetails] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    // Call return request server action
    const res = await createReturnRequestAction(
      orderNumber,
      phone,
      reason,
      details,
      ['ALL_ITEMS']
    );

    setLoading(false);
    if (res?.success) {
      setMessage('Return/Exchange request submitted! Our team will review and contact you via WhatsApp.');
      setTimeout(() => router.push('/account'), 3000);
    } else {
      setError(res?.error || 'Failed to submit return request');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-xl mx-auto px-4 py-16 w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Request Return / Exchange</h1>
          <p className="text-xs uppercase tracking-widest text-[#8C8275]">7-Day Inspect & Exchange Guarantee</p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/10 border border-red-800 text-red-800 text-xs font-semibold rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold rounded flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Order Number *</label>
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
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Registered Phone Number *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Reason for Return / Exchange *</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            >
              <option value="SIZE_EXCHANGE">Size / Dimension Exchange</option>
              <option value="COLOR_EXCHANGE">Color / Shade Exchange</option>
              <option value="DAMAGED_ITEM">Received Damaged / Defective Item</option>
              <option value="INCORRECT_ITEM">Received Incorrect Product</option>
              <option value="OTHER">Other Reason</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Additional Details</label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Specify the replacement color or detail your issue..."
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors disabled:opacity-50"
          >
            {loading ? 'Submitting Request...' : 'SUBMIT RETURN REQUEST'}
          </button>
        </form>
      </main>

      <Footer />
    </div>
  );
}
