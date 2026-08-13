'use client';

import { getAllCourierConfigurations } from '@/lib/couriers';
import { Truck, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export default function CourierSettingsView() {
  const configs = getAllCourierConfigurations();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold font-serif text-stone-900">Courier Integration Settings</h2>
        <p className="text-xs text-stone-500">
          Configure API credentials for TCS, Leopards, and TRAX in environment variables. Manual shipment workflow is active by default.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {configs.map((c) => (
          <div key={c.provider} className="bg-white p-5 rounded-lg border border-stone-200 shadow-sm space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-base text-stone-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-stone-700" />
                  <span>{c.displayName}</span>
                </h3>
                <p className="text-xs text-stone-500 uppercase tracking-wider">Provider: {c.provider}</p>
              </div>

              {c.isConfigured ? (
                <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> API Connected
                </span>
              ) : c.provider === 'MANUAL' ? (
                <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready Out-of-Box
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> API Not Configured
                </span>
              )}
            </div>

            {c.provider !== 'MANUAL' && (
              <div className="text-xs text-stone-600 bg-stone-50 p-3 rounded border border-stone-200 space-y-2">
                <p className="font-semibold text-stone-900">Environment Variables:</p>
                {c.missingKeys.length > 0 ? (
                  <div className="space-y-1 text-red-700">
                    <p>Missing Credentials:</p>
                    {c.missingKeys.map((k) => (
                      <code key={k} className="block bg-red-100 px-2 py-0.5 rounded text-[11px] font-mono">
                        {k}
                      </code>
                    ))}
                  </div>
                ) : (
                  <p className="text-emerald-700 font-semibold">All required environment keys configured!</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
