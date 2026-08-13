'use client';

import { MessageCircle } from 'lucide-react';

interface WhatsAppButtonProps {
  number?: string;
  defaultMessage?: string;
  enabled?: boolean;
}

export default function WhatsAppButton({
  number = '923001234567',
  defaultMessage = "Assalamu Alaikum! I'm interested in your modest fashion products.",
  enabled = true,
}: WhatsAppButtonProps) {
  if (!enabled || !number) return null;

  const cleanNum = number.replace(/[^0-9]/g, '');
  const formattedNum = cleanNum.startsWith('92') ? cleanNum : '92' + cleanNum.replace(/^0/, '');
  const waUrl = `https://wa.me/${formattedNum}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 p-3.5 bg-[#25D366] text-white rounded-full shadow-2xl hover:scale-110 transition-all duration-300 flex items-center justify-center group"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-6 h-6 fill-white" />
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 whitespace-nowrap text-xs font-bold uppercase tracking-wider">
        Chat on WhatsApp
      </span>
    </a>
  );
}
