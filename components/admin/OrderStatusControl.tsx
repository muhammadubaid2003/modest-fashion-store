'use client';

import { useState } from 'react';
import { updateOrderStatusAction } from '@/actions/adminOrderActions';
import { OrderStatus } from '@/types';
import { CheckCircle2, RefreshCw } from 'lucide-react';

interface OrderStatusControlProps {
  orderId: string;
  currentStatus: OrderStatus;
}

const statusOptions: OrderStatus[] = [
  'PENDING',
  'AWAITING_CONFIRMATION',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
  'REFUNDED',
];

export default function OrderStatusControl({ orderId, currentStatus }: OrderStatusControlProps) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(currentStatus);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = await updateOrderStatusAction(orderId, selectedStatus, note);

    setLoading(false);
    if (res?.success) {
      setMessage('Order status updated successfully!');
      setNote('');
    } else {
      alert(res?.error || 'Failed to update order status');
    }
  }

  return (
    <form onSubmit={handleUpdate} className="space-y-4 bg-stone-50 p-4 rounded-lg border border-stone-200">
      <h4 className="font-bold text-stone-900 text-sm">Update Order Status</h4>

      {message && (
        <div className="p-2 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-stone-600 uppercase mb-1">Select Status</label>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
          className="w-full px-3 py-2 bg-white border border-stone-200 rounded text-sm text-stone-900 font-semibold"
        >
          {statusOptions.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-600 uppercase mb-1">Status Note (Optional)</label>
        <input
          type="text"
          placeholder="e.g. Courier tracking ID TCS-9988123"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-stone-200 rounded text-xs text-stone-900"
        />
      </div>

      <button
        type="submit"
        disabled={loading || selectedStatus === currentStatus}
        className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
      >
        {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
        <span>Save Status Update</span>
      </button>
    </form>
  );
}
