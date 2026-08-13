'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { restoreAbandonedCartAction } from '@/actions/abandonedCartActions';
import { useCart } from '@/lib/cartContext';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import { ShoppingBag, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface RecoverPageProps {
  params: Promise<{
    secureToken: string;
  }>;
}

export default function RecoverCartPage({ params }: RecoverPageProps) {
  const { secureToken } = use(params);
  const router = useRouter();
  const { addToCart, clearCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const [restoredCount, setRestoredCount] = useState(0);

  useEffect(() => {
    async function restore() {
      const res = await restoreAbandonedCartAction(secureToken);
      setLoading(false);

      if (res?.success && res.restoredItems) {
        clearCart();
        for (const item of res.restoredItems) {
          addToCart(item);
        }
        setRestoredCount(res.restoredItems.length);
        if (res.notices) setNotices(res.notices);
      } else {
        setError(res?.error || 'Unable to restore saved cart.');
      }
    }
    restore();
  }, [secureToken]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-xl mx-auto px-4 py-16 w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Restoring Saved Cart</h1>
          <p className="text-xs uppercase tracking-widest text-[#8C8275]">Validating live inventory & pricing</p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[#8C8275]">Checking live product stock...</div>
        ) : error ? (
          <div className="p-6 bg-white border border-[#EFECE6] text-center space-y-4 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-amber-800 mx-auto" />
            <h2 className="font-serif font-bold text-xl text-[#1A1918]">Cart Restoration Issue</h2>
            <p className="text-xs text-[#5C5245]">{error}</p>
            <Link
              href="/collections/all"
              className="inline-block px-6 py-2.5 bg-[#1A1918] text-[#FCFBF7] text-xs font-semibold uppercase tracking-wider"
            >
              Browse Catalog &rarr;
            </Link>
          </div>
        ) : (
          <div className="p-6 bg-white border border-[#EFECE6] text-center space-y-6 shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
            <div className="space-y-1">
              <h2 className="font-serif font-bold text-2xl text-[#1A1918]">Cart Restored!</h2>
              <p className="text-xs text-[#5C5245]">{restoredCount} items loaded back into your shopping bag.</p>
            </div>

            {notices.length > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs text-left space-y-1 rounded">
                <p className="font-bold uppercase tracking-wider text-[10px]">Inventory & Pricing Notice:</p>
                {notices.map((n, idx) => (
                  <p key={idx}>• {n}</p>
                ))}
              </div>
            )}

            <div className="pt-4 flex justify-center gap-4">
              <Link
                href="/checkout"
                className="w-full py-3 bg-[#1A1918] text-[#FCFBF7] text-xs font-bold uppercase tracking-widest hover:bg-[#5C5245] transition-colors flex items-center justify-center gap-2"
              >
                <span>PROCEED TO CHECKOUT</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
