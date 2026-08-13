import Link from 'next/link';
import WishlistButton from './WishlistButton';
import { Crown, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    regularPrice: number;
    salePrice?: number | null;
    images: { url: string; altText?: string | null }[];
    variants: { id: string; color: string; stockQuantity: number }[];
    category: { name: string };
    featured?: boolean;
    bestSeller?: boolean;
    newArrival?: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images[0]?.url ||
    '/products/Change_scarf_color_to_mauve_202608081505.jpeg';
  const secondaryImage = product.images[1]?.url || primaryImage;

  const totalStock = product.variants.reduce((acc, v) => acc + v.stockQuantity, 0);
  const uniqueColors = Array.from(new Set(product.variants.map((v) => v.color)));

  return (
    <div className="group flex flex-col space-y-3">
      {/* Aspect Ratio Image Container */}
      <div className="relative aspect-[4/5] bg-[#FAF8F5] rounded-sm overflow-hidden border border-[#E5D5AB]/80 shadow-xs transition-all duration-500 group-hover:border-[#7A1C2E] group-hover:shadow-md">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            className={`w-full h-full object-cover transition-all duration-700 ${
              secondaryImage !== primaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
            }`}
          />
          {secondaryImage !== primaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-105"
            />
          )}
        </Link>

        {/* Wishlist Heart Button */}
        <div className="absolute top-3 right-3 z-10">
          <WishlistButton productId={product.id} />
        </div>

        {/* Badges in Soft Pink & Maroon */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.salePrice && (
            <span className="bg-[#7A1C2E] text-[#F4E2B2] text-[9px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-xs border border-[#D4AF37]/50 flex items-center gap-1 shadow-sm">
              <Crown className="w-2.5 h-2.5 text-[#D4AF37]" />
              <span>SPECIAL OFFER</span>
            </span>
          )}
          {product.bestSeller && (
            <span className="bg-[#F5E5E8] text-[#7A1C2E] text-[9px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-xs border border-[#E8C8CD] flex items-center gap-1 shadow-sm">
              <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />
              <span>MOST LOVED ♡</span>
            </span>
          )}
          {product.newArrival && (
            <span className="bg-[#FAF8F5] text-[#7A1C2E] text-[9px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-xs border border-[#E5D5AB] shadow-xs">
              NEW ARRIVAL
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {totalStock === 0 && (
          <div className="absolute inset-0 bg-[#7A1C2E]/65 backdrop-blur-xs flex items-center justify-center pointer-events-none">
            <span className="bg-[#FAF8F5] text-[#7A1C2E] font-bold text-xs uppercase tracking-[0.25em] px-4 py-1.5 rounded-xs border border-[#D4AF37]">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="space-y-1.5 text-left pt-1">
        <span className="text-[9px] uppercase tracking-[0.3em] text-[#D4AF37] block font-bold">
          {product.category?.name || 'HIJAB UN NISA'}
        </span>
        <Link
          href={`/products/${product.slug}`}
          className="block font-serif text-base font-medium text-[#1C2421] hover:text-[#7A1C2E] transition-colors line-clamp-1 leading-snug"
        >
          {product.name}
        </Link>

        {/* Price Formatting */}
        <div className="flex items-center gap-2.5 text-xs pt-0.5">
          {product.salePrice ? (
            <>
              <span className="font-bold text-[#7A1C2E] text-sm font-serif">Rs. {product.salePrice.toLocaleString()}</span>
              <span className="line-through text-[#6B7270] text-xs font-light">Rs. {product.regularPrice.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-bold text-[#1C2421] text-sm font-serif">Rs. {product.regularPrice.toLocaleString()}</span>
          )}
        </div>

        {/* Color Swatch Badges */}
        {uniqueColors.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1.5">
            {uniqueColors.slice(0, 4).map((color, idx) => (
              <span
                key={idx}
                className="text-[9px] px-2 py-0.5 bg-[#F5E5E8] border border-[#E8C8CD] rounded-xs text-[#7A1C2E] font-medium tracking-wide"
              >
                {color}
              </span>
            ))}
            {uniqueColors.length > 4 && (
              <span className="text-[10px] text-[#6B7270] font-serif italic">+{uniqueColors.length - 4} shades</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
