'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, X, Loader2 } from 'lucide-react';

export default function PredictiveSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.products || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-[#1A1918] hover:text-[#8C8275] p-1.5 transition-colors"
        title="Search Products"
      >
        <Search className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="fixed inset-x-0 top-20 z-50 bg-[#FCFBF7] border-b border-[#EFECE6] shadow-2xl p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="relative flex items-center">
              <Search className="w-5 h-5 absolute left-4 text-[#8C8275]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hijabs, niqabs, undercaps, magnetic pins..."
                className="w-full pl-12 pr-10 py-3 bg-white border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
              />
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-3 p-1 text-[#8C8275] hover:text-[#1A1918]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loading && (
              <div className="py-4 text-center text-xs text-[#8C8275] flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching catalog...</span>
              </div>
            )}

            {results.length > 0 && (
              <div className="bg-white border border-[#EFECE6] divide-y divide-[#EFECE6] max-h-80 overflow-y-auto">
                {results.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="p-3 flex items-center justify-between hover:bg-[#F7F4EE] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-[#F7F4EE] rounded overflow-hidden flex-shrink-0 border border-[#EFECE6]">
                        <img
                          src={prod.images[0]?.url || 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=200&q=80'}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[#1A1918]">{prod.name}</h4>
                        <p className="text-[11px] text-[#8C8275]">{prod.category.name}</p>
                      </div>
                    </div>

                    <span className="font-bold text-xs text-[#1A1918]">
                      Rs. {(prod.salePrice || prod.regularPrice).toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
