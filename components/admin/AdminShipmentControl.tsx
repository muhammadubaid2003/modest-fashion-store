'use client';

import { useState } from 'react';
import { createShipmentAction, updateShipmentStatusAction } from '@/actions/shipmentActions';
import { CourierProviderType } from '@/lib/couriers/types';
import { Truck, ExternalLink, AlertCircle, CheckCircle2, Plus } from 'lucide-react';

interface AdminShipmentControlProps {
  orderId: string;
  orderNumber: string;
  customerPhone: string;
  shipments: any[];
  courierConfigs: any[];
}

export default function AdminShipmentControl({
  orderId,
  orderNumber,
  customerPhone,
  shipments,
  courierConfigs,
}: AdminShipmentControlProps) {
  const [provider, setProvider] = useState<CourierProviderType>('MANUAL');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedConfig = courierConfigs.find((c) => c.provider === provider);

  async function handleCreateShipment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await createShipmentAction(
      orderId,
      provider,
      trackingNumber || undefined,
      trackingUrl || undefined,
      bookingRef || undefined,
      notes || undefined
    );

    setLoading(false);
    if (res?.success) {
      setTrackingNumber('');
      setTrackingUrl('');
      setBookingRef('');
      setNotes('');
    } else {
      setError(res?.error || 'Failed to create shipment');
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-stone-100 pb-3">
        <h3 className="font-serif font-bold text-stone-900 text-lg flex items-center gap-2">
          <Truck className="w-5 h-5 text-stone-700" />
          <span>Shipment & Dispatch Management ({shipments.length})</span>
        </h3>
      </div>

      {/* Existing Shipments List */}
      {shipments.length > 0 && (
        <div className="space-y-3">
          {shipments.map((s) => (
            <div key={s.id} className="p-4 bg-stone-50 border border-stone-200 rounded-md space-y-2 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-bold text-sm text-stone-900">{s.courierProvider} Courier</span>
                  <p className="text-stone-500 font-mono">Tracking CN: {s.trackingNumber}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900">
                  {s.shipmentStatus}
                </span>
              </div>

              {s.trackingUrl && (
                <a
                  href={s.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-stone-900 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Track Shipment Online</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Assign / Create Shipment Form */}
      <form onSubmit={handleCreateShipment} className="space-y-4 pt-2">
        <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700">Assign New Shipment</h4>

        {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded">{error}</div>}

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Select Courier *</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as CourierProviderType)}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs font-bold text-stone-900"
          >
            <option value="MANUAL">Manual / Self Courier</option>
            <option value="TCS">TCS Express</option>
            <option value="LEOPARDS">Leopards Courier</option>
            <option value="TRAX">TRAX Express</option>
          </select>
        </div>

        {selectedConfig && !selectedConfig.isConfigured && provider !== 'MANUAL' && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>
              Courier API not configured. You can still enter shipment details manually.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Tracking Number (CN)</label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. TCS-77890123"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs font-mono text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Tracking URL (Optional)</label>
            <input
              type="url"
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="https://tcsexpress.com/track?cn=..."
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-stone-900 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded hover:bg-stone-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Creating Shipment...' : 'CREATE & DISPATCH SHIPMENT'}</span>
        </button>
      </form>
    </div>
  );
}
