'use client';

import { Printer } from 'lucide-react';

export default function PrintButton({ label = 'Print Document' }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="px-4 py-2 bg-stone-900 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded hover:bg-stone-800 transition-colors flex items-center gap-2"
    >
      <Printer className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}
