'use client';

import { useState } from 'react';
import { createDiscountCodeAction, toggleDiscountCodeAction } from '@/actions/discountActions';
import { Plus, Tag, ToggleLeft, ToggleRight } from 'lucide-react';

export default function DiscountForm() {
  const [code, setCode] = useState('');
  const [type, setType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [amount, setAmount] = useState<number>(10);
  const [minSubtotal, setMinSubtotal] = useState<number>(2000);
  const [usageLimit, setUsageLimit] = useState<number | ''>(100);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await createDiscountCodeAction(
      code,
      type,
      amount,
      minSubtotal,
      usageLimit === '' ? undefined : usageLimit
    );

    setLoading(false);
    if (res?.success) {
      setCode('');
      alert('Discount code created!');
    } else {
      setError(res?.error || 'Failed to create code');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4 max-w-xl">
      <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
        <Tag className="w-5 h-5 text-stone-700" />
        <span>Create New Promo Code</span>
      </h3>

      {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Coupon Code *</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. HAYAH10"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm font-mono text-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Discount Type *</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
          >
            <option value="PERCENTAGE">Percentage (% Off)</option>
            <option value="FIXED">Fixed Amount (PKR Off)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
            {type === 'PERCENTAGE' ? 'Discount Percentage (%) *' : 'Discount Amount (PKR) *'}
          </label>
          <input
            type="number"
            required
            min={1}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 font-bold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Min Order Subtotal (PKR)</label>
          <input
            type="number"
            min={0}
            value={minSubtotal}
            onChange={(e) => setMinSubtotal(Number(e.target.value))}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 font-bold"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 bg-stone-900 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded hover:bg-stone-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        <span>{loading ? 'Creating Code...' : 'Create Promo Code'}</span>
      </button>
    </form>
  );
}
