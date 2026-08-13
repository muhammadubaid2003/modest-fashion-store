'use client';

import { useState } from 'react';
import { subscribeBackInStockAction } from '@/actions/subscriptionActions';
import { Bell, Check, AlertCircle } from 'lucide-react';

interface BackInStockFormProps {
  variantId: string;
  productName: string;
  variantColor: string;
}

export default function BackInStockForm({ variantId, productName, variantColor }: BackInStockFormProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const res = await subscribeBackInStockAction(variantId, email, phone);
    setLoading(false);

    if (res?.success) {
      setMessage(res.message || 'Subscribed successfully!');
      setEmail('');
      setPhone('');
    } else {
      setError(res?.error || 'Subscription failed');
    }
  }

  return (
    <div className="p-5 bg-amber-50/60 border border-amber-200 rounded-sm space-y-3 text-[#1A1918]">
      <div className="flex items-center gap-2">
        <Bell className="w-4 h-4 text-amber-800 flex-shrink-0" />
        <h4 className="font-bold text-xs uppercase tracking-wider text-amber-900">
          Notify Me When Back In Stock
        </h4>
      </div>
      <p className="text-xs text-[#5C5245]">
        This variant ({variantColor}) is currently out of stock. Enter your email/WhatsApp to receive instant alert when restocked!
      </p>

      {message && (
        <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold rounded flex items-center gap-1.5">
          <Check className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-2.5 bg-red-100 border border-red-300 text-red-800 text-xs font-semibold rounded flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email (required)"
          className="w-full px-3 py-2 bg-white border border-[#EFECE6] text-xs text-[#1A1918] focus:outline-none"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="WhatsApp Number (optional)"
          className="w-full px-3 py-2 bg-white border border-[#EFECE6] text-xs text-[#1A1918] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors disabled:opacity-50"
        >
          {loading ? 'Subscribing...' : 'NOTIFY ME ON RESTOCK'}
        </button>
      </form>
    </div>
  );
}
