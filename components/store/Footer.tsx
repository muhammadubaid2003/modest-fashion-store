import Link from 'next/link';
import { Crown, Sparkles, ShieldCheck } from 'lucide-react';

export default function Footer({ storeName = 'Hijab Un Nisa' }: { storeName?: string }) {
  return (
    <footer className="bg-[#1C1014] text-[#FFFFFF] pt-16 pb-12 border-t-2 border-[#D4AF37]/60 font-sans relative overflow-hidden">
      {/* Royal Metallic Gold SVG Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.09] pointer-events-none z-0 overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="royal-footer-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
              {/* Interlocking Arch & Botanical Diamond Line Motifs */}
              <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="none" stroke="#D4AF37" strokeWidth="1" />
              <circle cx="30" cy="30" r="14" fill="none" stroke="#D4AF37" strokeWidth="0.8" />
              <path d="M30 16 L30 44 M16 30 L44 30" stroke="#D4AF37" strokeWidth="0.5" />
              <circle cx="0" cy="0" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.6" />
              <circle cx="60" cy="0" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.6" />
              <circle cx="0" cy="60" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.6" />
              <circle cx="60" cy="60" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#royal-footer-pattern)" />
        </svg>
      </div>

      {/* Subtle Royal Accent Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">
        {/* Top Feature Strip - Dark Obsidian Cards with Gold & White Text */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 border-b border-[#D4AF37]/30 text-center">
          <div className="flex items-center justify-center gap-3 p-4 bg-[#28161C]/90 rounded-xs border border-[#D4AF37]/30 shadow-sm backdrop-blur-xs">
            <Crown className="w-6 h-6 text-[#D4AF37] flex-shrink-0" />
            <div className="text-left">
              <h5 className="font-royal text-xs font-bold uppercase tracking-[0.2em] text-[#F4E2B2]">Hijabs</h5>
              <p className="text-xs text-[#E8D8DA] font-medium">Chiffon Georgette · Saudi Georgette · Organic Modal · Silk</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 p-4 bg-[#28161C]/90 rounded-xs border border-[#D4AF37]/30 shadow-sm backdrop-blur-xs">
            <ShieldCheck className="w-6 h-6 text-[#D4AF37] flex-shrink-0" />
            <div className="text-left">
              <h5 className="font-royal text-xs font-bold uppercase tracking-[0.2em] text-[#F4E2B2]">Secure COD</h5>
              <p className="text-xs text-[#E8D8DA] font-medium">Cash on Delivery across all Cities in Pakistan</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 p-4 bg-[#28161C]/90 rounded-xs border border-[#D4AF37]/30 shadow-sm backdrop-blur-xs">
            <Sparkles className="w-6 h-6 text-[#D4AF37] flex-shrink-0" />
            <div className="text-left">
              <h5 className="font-royal text-xs font-bold uppercase tracking-[0.2em] text-[#F4E2B2]">Bespoke Packaging</h5>
              <p className="text-xs text-[#E8D8DA] font-medium">Delivered in Royal Signature Gift Box</p>
            </div>
          </div>
        </div>

        {/* Main Footer Navigation Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="space-y-5 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xs flex items-center shadow-md border border-[#D4AF37]">
                <img
                  src="/brand/hijab-un-nisa-logo.jpeg"
                  alt={storeName}
                  className="h-12 w-auto object-contain rounded-xs"
                />
              </div>
              <div>
                <h3 className="font-royal text-xl font-bold tracking-[0.25em] text-[#F4E2B2] uppercase">
                  {storeName}
                </h3>
                <span className="text-[9px] uppercase tracking-[0.35em] text-[#D4AF37] font-extrabold block">
                  ✦ Modest • Elegant • Timeless ✦
                </span>
              </div>
            </div>

            <p className="text-xs text-[#E8D8DA] leading-relaxed max-w-sm font-light">
              At Hijab Un Nisa, we define haute couture modesty. Hand-selected premium fabrics, regal Saudi cuts, and timeless accessories crafted for modesty across Pakistan.
            </p>

            <div className="pt-2 text-xs text-[#F4E2B2] space-y-1 font-mono font-bold tracking-wider">
              <p>WhatsApp: 0330 4099218</p>
              <p>WhatsApp: 0330 4099218</p>
            </div>
          </div>

          {/* SHOP Column */}
          <div className="space-y-4">
            <h4 className="font-royal font-bold text-xs uppercase tracking-[0.2em] text-[#F4E2B2] border-b border-[#D4AF37]/30 pb-2">
              Collections
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FFFFFF] font-medium">
              <li><Link href="/collections/all?newArrival=true" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-[#D4AF37]" /> New Arrivals</Link></li>
              <li><Link href="/collections/hijabs" className="hover:text-[#D4AF37] transition-colors">Chiffon Hijabs</Link></li>
              <li><Link href="/collections/niqabs" className="hover:text-[#D4AF37] transition-colors">Saudi Niqab Veil</Link></li>
              <li><Link href="/collections/accessories" className="hover:text-[#D4AF37] transition-colors">Gold Hijab Pins & Magnets</Link></li>
              <li><Link href="/collections/all?bestSeller=true" className="hover:text-[#D4AF37] transition-colors">Best Sellers</Link></li>
            </ul>
          </div>

          {/* HELP Column */}
          <div className="space-y-4">
            <h4 className="font-royal font-bold text-xs uppercase tracking-[0.2em] text-[#F4E2B2] border-b border-[#D4AF37]/30 pb-2">
              Concierge
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FFFFFF] font-medium">
              <li><Link href="/track-order" className="hover:text-[#D4AF37] transition-colors">Track Order</Link></li>
              <li><Link href="/account/returns/new" className="hover:text-[#D4AF37] transition-colors">Exchange Policy</Link></li>
              <li><Link href="/collections/hijabs" className="hover:text-[#D4AF37] transition-colors">Silk & Chiffon Care</Link></li>
              <li><Link href="/account" className="hover:text-[#D4AF37] transition-colors">Account Login</Link></li>
            </ul>
          </div>

          {/* CONNECT Column */}
          <div className="space-y-4">
            <h4 className="font-royal font-bold text-xs uppercase tracking-[0.2em] text-[#F4E2B2] border-b border-[#D4AF37]/30 pb-2">
              Social Atelier
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FFFFFF] font-medium">
              <li><a href="https://instagram.com/hijab_un_nisa678" target="_blank" rel="noopener noreferrer" className="hover:text-[#D4AF37] transition-colors">Instagram (@hijab_un_nisa678)</a></li>
              <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#D4AF37] transition-colors">Facebook Official</a></li>
              <li><a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#D4AF37] transition-colors">TikTok Lookbook</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#D4AF37]/30 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-[#E8D8DA] gap-4 font-serif">
          <p>© 2026 {storeName} Modest Couture. All Rights Reserved.</p>

          <div className="flex items-center gap-2 text-[10px] font-sans uppercase">
            <span className="px-3 py-1 bg-[#28161C] border border-[#D4AF37]/40 rounded-xs text-[#F4E2B2] font-bold">Cash On Delivery</span>
            <span className="px-3 py-1 bg-[#28161C] border border-[#D4AF37]/40 rounded-xs text-[#F4E2B2] font-bold">Bank Transfer</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
