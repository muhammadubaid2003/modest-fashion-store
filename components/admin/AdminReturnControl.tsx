'use client';

import { useState } from 'react';
import { updateReturnStatusAction } from '@/actions/returnActions';

interface AdminReturnControlProps {
  returnId: string;
  currentStatus: string;
}

export default function AdminReturnControl({ returnId, currentStatus }: AdminReturnControlProps) {
  const [status, setStatus] = useState(currentStatus);
  const [restockChoice, setRestockChoice] = useState<'RETURN_TO_STOCK' | 'DAMAGED'>('RETURN_TO_STOCK');
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    const res = await updateReturnStatusAction(returnId, status, restockChoice, adminNotes);
    setLoading(false);
    if (!res?.success) alert(res?.error || 'Failed to update return status');
  }

  return (
    <div className="space-y-2 text-left bg-stone-50 p-3 rounded border border-stone-200 text-xs">
      <div className="flex gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-2 py-1 bg-white border border-stone-200 rounded font-semibold text-stone-900"
        >
          <option value="REQUESTED">REQUESTED</option>
          <option value="UNDER_REVIEW">UNDER_REVIEW</option>
          <option value="APPROVED">APPROVED</option>
          <option value="ITEM_RECEIVED">ITEM_RECEIVED</option>
          <option value="RESTOCKED">RESTOCKED</option>
          <option value="REFUNDED">REFUNDED</option>
          <option value="REJECTED">REJECTED</option>
        </select>

        {(status === 'RESTOCKED' || status === 'ITEM_RECEIVED') && (
          <select
            value={restockChoice}
            onChange={(e) => setRestockChoice(e.target.value as any)}
            className="px-2 py-1 bg-white border border-stone-200 rounded text-stone-900 font-bold"
          >
            <option value="RETURN_TO_STOCK">Return to Stock (+Qty)</option>
            <option value="DAMAGED">Damaged (Do Not Restock)</option>
          </select>
        )}
      </div>

      <input
        type="text"
        placeholder="Admin note for customer..."
        value={adminNotes}
        onChange={(e) => setAdminNotes(e.target.value)}
        className="w-full px-2 py-1 bg-white border border-stone-200 rounded"
      />

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full py-1 bg-stone-900 text-amber-100 font-semibold rounded hover:bg-stone-800 disabled:opacity-50"
      >
        {loading ? 'Updating...' : 'Update Return Status'}
      </button>
    </div>
  );
}
