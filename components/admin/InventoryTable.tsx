'use client';

import { useState } from 'react';
import InventoryAdjustModal from './InventoryAdjustModal';
import { Edit3 } from 'lucide-react';

interface InventoryTableProps {
  variants: any[];
}

export default function InventoryTable({ variants }: InventoryTableProps) {
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);

  return (
    <div>
      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wider">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Variant (Color / Fabric)</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Available Qty</th>
                <th className="py-3 px-4">Low Stock Limit</th>
                <th className="py-3 px-4">Calculated Status</th>
                <th className="py-3 px-4 text-right">Stock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {variants.map((v) => {
                let statusLabel = 'IN STOCK';
                let statusBg = 'bg-emerald-100 text-emerald-800';

                if (v.stockQuantity === 0) {
                  statusLabel = 'OUT OF STOCK';
                  statusBg = 'bg-red-100 text-red-800';
                } else if (v.stockQuantity <= v.lowStockThreshold) {
                  statusLabel = 'LOW STOCK';
                  statusBg = 'bg-amber-100 text-amber-800';
                }

                return (
                  <tr key={v.id} className="hover:bg-stone-50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-stone-900">{v.product.name}</td>
                    <td className="py-3 px-4">
                      {v.color} ({v.fabric} - {v.size})
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-stone-600">{v.sku}</td>
                    <td className="py-3 px-4 font-bold text-base">{v.stockQuantity}</td>
                    <td className="py-3 px-4 text-stone-500">{v.lowStockThreshold}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${statusBg}`}>
                        {statusLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedVariant(v)}
                        className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-semibold rounded inline-flex items-center gap-1 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Adjust Stock</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedVariant && (
        <InventoryAdjustModal
          variant={selectedVariant}
          onClose={() => setSelectedVariant(null)}
        />
      )}
    </div>
  );
}
