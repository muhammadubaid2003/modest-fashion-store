'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { toggleWishlistAction } from '@/actions/wishlistActions';

interface WishlistButtonProps {
  productId: string;
  initialInWishlist?: boolean;
}

export default function WishlistButton({ productId, initialInWishlist = false }: WishlistButtonProps) {
  const [inWishlist, setInWishlist] = useState(initialInWishlist);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    let guestId = localStorage.getItem('hun_guest_id');
    if (!guestId) {
      guestId = `guest-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('hun_guest_id', guestId);
    }

    const res = await toggleWishlistAction(productId, guestId);
    setLoading(false);

    if (res?.success) {
      setInWishlist(Boolean(res.inWishlist));
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`p-2 rounded-full border transition-all shadow-xs ${
        inWishlist
          ? 'bg-[#E8C8C5]/60 border-[#D29799] text-[#973C4D]'
          : 'bg-[#FBF4F1] border-[#E8D3CE] text-[#973C4D] hover:bg-[#E8C8C5]/40'
      }`}
      title={inWishlist ? 'Remove from Wishlist ♡' : 'Add to Wishlist ♡'}
    >
      <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#973C4D] text-[#973C4D]' : 'text-[#973C4D]'}`} />
    </button>
  );
}
