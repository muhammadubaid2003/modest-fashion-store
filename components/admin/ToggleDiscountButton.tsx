'use client';

import { useState } from 'react';
import { toggleDiscountCodeAction } from '@/actions/discountActions';

export default function ToggleDiscountButton({ id, currentStatus }: { id: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    await toggleDiscountCodeAction(id);
    setLoading(false);
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
        currentStatus === 'ACTIVE'
          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
          : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
      }`}
    >
      {currentStatus === 'ACTIVE' ? 'Disable' : 'Enable'}
    </button>
  );
}
