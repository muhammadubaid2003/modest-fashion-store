'use client';

import { useState } from 'react';
import { adjustInventoryAction } from '@/actions/inventoryActions';
import { X, Check } from 'lucide-react';

interface InventoryAdjustModalProps {
  variant: any;
  onClose: () => void;
}

export default function InventoryAdjustModal({ variant, onClose }: InventoryAdjustModalProps) {
  const [newQuantity, setNewQuantity] = useState<number>(variant.stockQuantity);
  const [reason, setReason] = useState<'RESTOCK' | 'ADJUSTMENT' | 'RETURN' | 'DAMAGE'>('RESTOCK');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await adjustInventoryAction(variant.id, Number(newQuantity), reason, note);

    if (res?.success) {
      onClose();
    } else {
      setError(res?.error || 'Failed to adjust stock');
      setLoading(false);
    }
  }

  const changeDiff = newQuantity - variant.stockQuantity;

  return (
    <div className="fixed inset-0 bg-stone-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-stone-200 shadow-xl max-w-md w-full p-6 space-y-5 text-stone-800">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="font-bold text-lg font-serif text-stone-900">Adjust Inventory</h3>
            <p className="text-xs text-stone-500">{variant.product.name} ({variant.color})</p>
          </div>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-stone-50 rounded border border-stone-200 text-xs flex justify-between">
            <div>
              <span className="text-stone-500 block">Current Quantity</span>
              <span className="font-bold text-base text-stone-900">{variant.stockQuantity}</span>
            </div>
            <div>
              <span className="text-stone-500 block">SKU</span>
              <span className="font-mono text-stone-800">{variant.sku}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">New Stock Quantity *</label>
            <input
              type="number"
              required
              min={0}
              value={newQuantity}
              onChange={(e) => setNewQuantity(Number(e.target.value))}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-base font-bold text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
            {changeDiff !== 0 && (
              <p className={`text-xs mt-1 font-semibold ${changeDiff > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                Stock Change: {changeDiff > 0 ? `+${changeDiff}` : changeDiff} units
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Adjustment Reason *</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as any)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            >
              <option value="RESTOCK">RESTOCK (Stock Received)</option>
              <option value="ADJUSTMENT">ADJUSTMENT (Audit Correction)</option>
              <option value="RETURN">RETURN (Customer Return to Stock)</option>
              <option value="DAMAGE">DAMAGE (Damaged / Written Off)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Audit Note / PO Number</label>
            <input
              type="text"
              placeholder="e.g. Shipment PO-8812 received from Lahore supplier"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-stone-300 rounded text-sm font-semibold hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-stone-900 text-amber-100 rounded text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
            >
              {loading ? 'Recording Movement...' : 'Save Stock Adjustment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
