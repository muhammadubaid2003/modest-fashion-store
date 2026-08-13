'use client';

import { useState } from 'react';
import { exportOrdersCsvAction } from '@/actions/exportActions';
import { Download, FileSpreadsheet, X } from 'lucide-react';

export default function CsvExportModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [dateRange, setDateRange] = useState('30days');
  const [orderStatus, setOrderStatus] = useState('');
  const [format, setFormat] = useState<'SUMMARY' | 'ITEMS'>('SUMMARY');
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    const res = await exportOrdersCsvAction({
      dateRange,
      orderStatus: orderStatus || undefined,
      format,
    });
    setLoading(false);

    if (res?.success && res.csvData) {
      const blob = new Blob([res.csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', res.filename || 'orders-export.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsOpen(false);
    } else {
      alert(res?.error || 'Failed to export CSV');
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-stone-900 text-amber-100 text-xs font-semibold uppercase tracking-wider rounded hover:bg-stone-800 transition-colors flex items-center gap-2"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>EXPORT CSV</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-stone-200 shadow-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-serif font-bold text-stone-900 text-lg flex items-center gap-2">
                <Download className="w-5 h-5 text-stone-700" />
                <span>Export Orders to CSV</span>
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-stone-400 hover:text-stone-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Export Layout</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-stone-900 font-bold"
                >
                  <option value="SUMMARY">Order Summary CSV (1 order per row)</option>
                  <option value="ITEMS">Order Items CSV (1 line item per row)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Date Range Filter</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-stone-900"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today Only</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Order Status Filter</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-stone-900"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="RETURNED">RETURNED</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleExport}
              disabled={loading}
              className="w-full py-2.5 bg-stone-900 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded hover:bg-stone-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{loading ? 'Generating CSV...' : 'DOWNLOAD CSV FILE'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
