'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import ProductCard from '@/components/store/ProductCard';
import { getCustomerWishlistAction } from '@/actions/wishlistActions';
import { Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWishlist() {
      const guestId = localStorage.getItem('hayah_guest_id') || undefined;
      const res = await getCustomerWishlistAction(guestId);
      setProducts(res || []);
      setLoading(false);
    }
    loadWishlist();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 w-full">
        <div className="text-center space-y-2 border-b border-[#EFECE6] pb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1918]">Your Saved Wishlist</h1>
          <p className="text-xs text-[#8C8275] uppercase tracking-widest">{products.length} items saved</p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-[#8C8275]">Loading your saved items...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#F7F4EE] text-[#8C8275] flex items-center justify-center mx-auto border border-[#EFECE6]">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="font-serif font-bold text-2xl text-[#1A1918]">Your wishlist is empty</h2>
            <p className="text-sm text-[#5C5245] max-w-md mx-auto">
              Save your favorite hijabs, niqabs, and accessories by clicking the heart icon on any product.
            </p>
            <Link
              href="/collections/all"
              className="inline-block px-8 py-3.5 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors"
            >
              Explore Catalog &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
