'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cartContext';
import { ShoppingBag, ArrowRight, MessageCircle, Check, AlertTriangle, ShieldCheck, Crown, Sparkles } from 'lucide-react';
import BackInStockForm from '@/components/store/BackInStockForm';
import ProductReviewsSection from '@/components/store/ProductReviewsSection';

interface ProductDetailViewProps {
  product: any;
  whatsappNumber: string;
}

export default function ProductDetailView({ product, whatsappNumber }: ProductDetailViewProps) {
  const router = useRouter();
  const { addToCart } = useCart();

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const selectedVariant = product.variants[selectedVariantIndex] || product.variants[0];
  const images = product.images.length > 0 ? product.images : [{ url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80' }];

  const activePrice = selectedVariant?.priceOverride ?? product.salePrice ?? product.regularPrice;
  const isOutOfStock = !selectedVariant || selectedVariant.stockQuantity === 0;

  function handleAddToCart() {
    if (isOutOfStock) return;

    addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      productName: product.name,
      productSlug: product.slug,
      productImage: images[0]?.url,
      color: selectedVariant.color,
      fabric: selectedVariant.fabric,
      size: selectedVariant.size,
      sku: selectedVariant.sku,
      price: activePrice,
      quantity,
      maxStock: selectedVariant.stockQuantity,
    });

    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 3000);
  }

  function handleBuyNow() {
    handleAddToCart();
    router.push('/checkout');
  }

  // Dynamic WhatsApp prefilled message
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const waPrefilledText = `Assalamu Alaikum!\n\nI'm interested in:\n${product.name}\n\nVariant:\n${selectedVariant?.color} (${selectedVariant?.fabric})\n\nPrice:\nRs. ${activePrice.toLocaleString()}\n\nProduct URL:\n${currentUrl}\n\nPlease provide more information.`;
  
  const cleanWaNum = whatsappNumber.replace(/[^0-9]/g, '');
  const formattedWaNum = cleanWaNum.startsWith('92') ? cleanWaNum : '92' + cleanWaNum.replace(/^0/, '');
  const waUrl = `https://wa.me/${formattedWaNum}?text=${encodeURIComponent(waPrefilledText)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start font-sans">
      {/* Product Image Gallery */}
      <div className="space-y-4">
        {/* Main Image Container */}
        <div className="relative aspect-[3/4] bg-[#FAF8F5] rounded-xs overflow-hidden border-2 border-[#E5D5AB] shadow-md group">
          <img
            src={images[selectedImageIndex]?.url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.salePrice && (
            <span className="absolute top-4 left-4 bg-[#7A1C2E] text-[#F4E2B2] text-[10px] font-bold uppercase tracking-[0.25em] px-3 py-1 rounded-xs border border-[#D4AF37] shadow-sm flex items-center gap-1">
              <Crown className="w-3 h-3 text-[#D4AF37]" />
              <span>ROYAL SALE</span>
            </span>
          )}
        </div>

        {/* Image Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-20 aspect-[3/4] rounded-xs overflow-hidden border-2 bg-[#FAF8F5] flex-shrink-0 transition-all ${
                  selectedImageIndex === idx ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]' : 'border-[#E5D5AB] opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Information & Purchasing */}
      <div className="space-y-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#D4AF37] block">
            {product.category?.name || 'ROYAL COUTURE'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#0B1713] mt-1 leading-snug">{product.name}</h1>
          <p className="text-xs font-mono text-[#6B7270] mt-1">ATELIER SKU: {selectedVariant?.sku || product.sku}</p>
        </div>

        {/* Pricing */}
        <div className="flex items-center gap-3 border-y border-[#E5D5AB]/60 py-4">
          {product.salePrice ? (
            <>
              <span className="font-serif text-2xl font-bold text-[#7A1C2E]">Rs. {activePrice.toLocaleString()}</span>
              <span className="line-through text-[#6B7270] text-sm font-light">Rs. {product.regularPrice.toLocaleString()}</span>
              <span className="text-[11px] font-bold bg-[#FAF8F5] text-[#7A1C2E] border border-[#D4AF37] px-2.5 py-0.5 rounded-xs tracking-wider">
                SAVE RS. {(product.regularPrice - product.salePrice).toLocaleString()}
              </span>
            </>
          ) : (
            <span className="font-serif text-2xl font-bold text-[#0B1713]">Rs. {activePrice.toLocaleString()}</span>
          )}
        </div>

        {/* Short Description */}
        <p className="text-sm text-[#6B7270] font-light leading-relaxed">{product.shortDescription}</p>

        {/* Variant Selection (Colors / Fabric) */}
        <div className="space-y-3 pt-2">
          <label className="block text-xs font-bold uppercase tracking-[0.2em] text-[#0B1713] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Select Shade / Fabric Edition</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {product.variants.map((variant: any, idx: number) => {
              const isSelected = selectedVariantIndex === idx;
              const varOutOfStock = variant.stockQuantity === 0;

              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantIndex(idx)}
                  className={`p-3 rounded-xs border text-left text-xs transition-all ${
                    isSelected
                      ? 'border-[#D4AF37] bg-[#0B1713] text-[#F4E2B2] shadow-md'
                      : varOutOfStock
                      ? 'border-[#E5D5AB] bg-[#F3ECE2]/50 text-[#6B7270] opacity-60'
                      : 'border-[#E5D5AB] bg-[#FAF8F5] text-[#0B1713] hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="font-bold">{variant.color}</div>
                  <div className="text-[10px] opacity-80">{variant.fabric}</div>
                  <div className="text-[10px] mt-1 font-semibold">
                    {varOutOfStock ? 'OUT OF STOCK' : `${variant.stockQuantity} in atelier`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stock Status Warning */}
        {isOutOfStock ? (
          <div className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs font-bold rounded-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-700" />
              <span>RESERVE REQUIRED — This shade edition is currently out of stock.</span>
            </div>

            <BackInStockForm
              variantId={selectedVariant.id}
              productName={product.name}
              variantColor={selectedVariant.color}
            />
          </div>
        ) : selectedVariant.stockQuantity <= selectedVariant.lowStockThreshold ? (
          <div className="p-3 bg-[#F3ECE2] border border-[#D4AF37] text-[#7A1C2E] text-xs font-semibold rounded-xs">
            ✦ Limited Atelier Quantity: Only {selectedVariant.stockQuantity} pieces remaining.
          </div>
        ) : null}

        {/* Quantity Selector */}
        {!isOutOfStock && (
          <div className="flex items-center gap-4 pt-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B1713]">Quantity:</span>
            <div className="flex items-center border border-[#E5D5AB] bg-[#FAF8F5]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-1.5 text-sm text-[#0B1713] hover:bg-[#F3ECE2]"
              >
                -
              </button>
              <span className="px-4 py-1.5 text-sm font-bold text-[#0B1713]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(selectedVariant.stockQuantity, q + 1))}
                className="px-3.5 py-1.5 text-sm text-[#0B1713] hover:bg-[#F3ECE2]"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 pt-4">
          {addedNotice && (
            <div className="p-3.5 bg-emerald-900 text-[#F4E2B2] text-xs font-bold rounded-xs flex items-center gap-2 border border-[#D4AF37]">
              <Check className="w-4 h-4 text-[#D4AF37]" />
              <span>Added to your royal shopping bag!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="w-full py-4 bg-[#7A1C2E] text-[#F4E2B2] font-bold text-xs uppercase tracking-[0.25em] hover:bg-[#5F1321] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 rounded-xs shadow-md border border-[#D4AF37]/50"
            >
              <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
              <span>{isOutOfStock ? 'RESERVE REQUESTED' : 'ADD TO BAG'}</span>
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="w-full py-4 border-2 border-[#0B1713] bg-[#FAF8F5] text-[#0B1713] font-bold text-xs uppercase tracking-[0.25em] hover:bg-[#0B1713] hover:text-[#F4E2B2] transition-all disabled:opacity-40 disabled:cursor-not-allowed rounded-xs"
            >
              EXPRESS BUY
            </button>
          </div>

          {/* ASK ON WHATSAPP Button */}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 bg-[#10241E] text-[#F4E2B2] font-bold text-xs uppercase tracking-[0.2em] hover:bg-[#0B1713] transition-all flex items-center justify-center gap-2 rounded-xs border border-[#D4AF37]/50 shadow-sm"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>ASK CONCIERGE ON WHATSAPP</span>
          </a>
        </div>

        {/* Detailed Description */}
        <div className="border-t border-[#E5D5AB] pt-6 space-y-3">
          <h3 className="font-royal font-bold text-xs text-[#0B1713] uppercase tracking-[0.2em]">Atelier Specifications & Care</h3>
          <p className="text-xs text-[#6B7270] leading-relaxed whitespace-pre-line font-light">{product.description}</p>
        </div>

        {/* Value badges */}
        <div className="grid grid-cols-2 gap-4 pt-4 text-xs text-[#6B7270] border-t border-[#E5D5AB]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>100% Original Royal Couture</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#D4AF37]" />
            <span>2-4 Business Days Express Delivery</span>
          </div>
        </div>

        {/* Reviews Section */}
        <ProductReviewsSection productId={product.id} reviews={product.reviews || []} />
      </div>
    </div>
  );
}
