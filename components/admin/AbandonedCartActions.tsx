'use client';

import { useState } from 'react';
import {
  sendAbandonedCartEmailAction,
  recordManualWhatsAppRecoveryAction,
  updateAbandonedCartStatusAction,
} from '@/actions/abandonedCartActions';
import { Mail, MessageCircle, Check, XCircle } from 'lucide-react';

interface AbandonedCartActionsProps {
  cartId: string;
  customerName?: string | null;
  phone?: string | null;
  email?: string | null;
  total: number;
  itemsSummary: string;
  secureToken: string;
  currentStatus: string;
}

export default function AbandonedCartActions({
  cartId,
  customerName,
  phone,
  email,
  total,
  itemsSummary,
  secureToken,
  currentStatus,
}: AbandonedCartActionsProps) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const recoveryUrl = `${baseUrl}/cart/recover/${secureToken}`;

  const cleanPhone = phone ? phone.replace(/[^0-9]/g, '') : '';
  const formattedPhone = cleanPhone.startsWith('0') ? `92${cleanPhone.slice(1)}` : cleanPhone;

  const waMessage = `Assalamu Alaikum ${customerName || 'Valued Customer'},\n\nWe noticed that you left some items in your cart at HAYAH Modest Wear.\n\nYour cart includes:\n${itemsSummary}\n\nCart Total: Rs. ${total.toLocaleString()}\n\nYou can continue your order here:\n${recoveryUrl}\n\nPlease let us know if you need any help.`;

  const waUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(waMessage)}`;

  async function handleSendEmail() {
    setLoading(true);
    setMsg(null);
    const res = await sendAbandonedCartEmailAction(cartId);
    setLoading(false);
    if (res?.success) setMsg(res.message || 'Recovery email sent!');
    else alert(res?.error || 'Failed to send email');
  }

  async function handleWhatsAppClick() {
    await recordManualWhatsAppRecoveryAction(cartId);
    window.open(waUrl, '_blank');
  }

  async function handleMarkExpired() {
    setLoading(true);
    await updateAbandonedCartStatusAction(cartId, 'EXPIRED');
    setLoading(false);
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
      <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3">
        Recovery Actions
      </h3>

      {msg && <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded">{msg}</div>}

      <div className="space-y-3">
        {email && currentStatus !== 'CONVERTED' && (
          <button
            onClick={handleSendEmail}
            disabled={loading}
            className="w-full py-2.5 bg-stone-900 text-amber-100 text-xs font-semibold uppercase tracking-wider rounded hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Mail className="w-4 h-4" />
            <span>{loading ? 'Sending...' : 'SEND RECOVERY EMAIL'}</span>
          </button>
        )}

        {phone && currentStatus !== 'CONVERTED' && (
          <button
            onClick={handleWhatsAppClick}
            className="w-full py-2.5 bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WHATSAPP CUSTOMER (MANUAL)</span>
          </button>
        )}

        {currentStatus !== 'EXPIRED' && currentStatus !== 'CONVERTED' && (
          <button
            onClick={handleMarkExpired}
            disabled={loading}
            className="w-full py-2 bg-stone-100 text-stone-700 text-xs font-semibold rounded hover:bg-stone-200 transition-colors flex items-center justify-center gap-2"
          >
            <XCircle className="w-4 h-4" />
            <span>MARK AS EXPIRED</span>
          </button>
        )}
      </div>
    </div>
  );
}
