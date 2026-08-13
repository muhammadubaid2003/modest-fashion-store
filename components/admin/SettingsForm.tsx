'use client';

import { useState } from 'react';
import { updateMultipleSettingsAction } from '@/actions/settingsActions';
import { Save, CheckCircle2, MessageSquare, Truck, Store } from 'lucide-react';

interface SettingsFormProps {
  initialSettings: Record<string, string>;
}

export default function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [storeName, setStoreName] = useState(initialSettings.store_name || 'HAYAH Modest Fashion');
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsapp_number || '923001234567');
  const [whatsappMessage, setWhatsappMessage] = useState(
    initialSettings.whatsapp_message || "Assalamu Alaikum! I'm interested in your products."
  );
  const [whatsappEnabled, setWhatsappEnabled] = useState(
    initialSettings.whatsapp_enabled !== 'false'
  );
  const [announcementText, setAnnouncementText] = useState(
    initialSettings.announcement_text || '✨ Free nationwide delivery on orders over Rs. 3,000 | Cash on Delivery Available'
  );
  const [shippingFee, setShippingFee] = useState(initialSettings.shipping_fee || '200');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    initialSettings.free_shipping_threshold || '3000'
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      store_name: storeName,
      whatsapp_number: whatsappNumber,
      whatsapp_message: whatsappMessage,
      whatsapp_enabled: String(whatsappEnabled),
      announcement_text: announcementText,
      shipping_fee: shippingFee,
      free_shipping_threshold: freeShippingThreshold,
    };

    const res = await updateMultipleSettingsAction(payload);
    setSaving(false);

    if (res?.success) {
      setMessage('Settings updated successfully!');
    } else {
      alert('Failed to update settings');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {message && (
        <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-md text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <span>{message}</span>
        </div>
      )}

      {/* WhatsApp Configuration Card */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-700" />
          <span>WhatsApp Floating Support Button (Section X)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
              WhatsApp Official Phone Number (Pakistani Format) *
            </label>
            <input
              type="text"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="e.g. 923001234567"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 font-mono"
            />
            <p className="text-[11px] text-stone-500 mt-1">Start with country code without plus (e.g. 923001234567)</p>
          </div>

          <div className="flex items-center gap-3 pt-6">
            <input
              type="checkbox"
              id="wa_enabled"
              checked={whatsappEnabled}
              onChange={(e) => setWhatsappEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-700 rounded border-stone-300"
            />
            <label htmlFor="wa_enabled" className="text-sm font-bold text-stone-800 cursor-pointer">
              Enable Floating WhatsApp Customer Widget
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
            Default Greeting Message
          </label>
          <textarea
            rows={2}
            value={whatsappMessage}
            onChange={(e) => setWhatsappMessage(e.target.value)}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
          />
        </div>
      </div>

      {/* Store & Shipping Settings Card */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
          <Truck className="w-5 h-5 text-stone-700" />
          <span>Store & Shipping Policy Settings</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Brand Name *</label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Announcement Banner Text</label>
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Standard Nationwide Delivery Charge (PKR) *</label>
            <input
              type="number"
              required
              value={shippingFee}
              onChange={(e) => setShippingFee(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Free Shipping Threshold (PKR Subtotal) *</label>
            <input
              type="number"
              required
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 font-bold"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3 bg-stone-900 text-amber-100 hover:bg-stone-800 font-semibold rounded text-sm uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
        </button>
      </div>
    </form>
  );
}
