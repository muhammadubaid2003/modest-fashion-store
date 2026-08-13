'use client';

import { useState } from 'react';
import Link from 'next/link';
import PredictiveSearch from './PredictiveSearch';
import { ShoppingBag, Heart, User, Menu, X, ChevronDown, ChevronRight, ShieldCheck, Truck, RotateCcw, Crown, Sparkles } from 'lucide-react';
import { useCart } from '@/lib/cartContext';

interface HeaderProps {
  announcementText?: string;
  storeName?: string;
  logoUrl?: string;
  categories?: { id: string; name: string; slug: string }[];
}

export default function Header({
  announcementText = '✦ FREE NATIONWIDE SHIPPING ON ORDERS OVER RS. 5,000 | CASH ON DELIVERY AVAILABLE ✦',
  storeName = 'Hijab Un Nisa',
  logoUrl = '/brand/hijab-un-nisa-logo.jpeg',
  categories = [],
}: HeaderProps) {
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);

  function toggleMobileAccordion(section: string) {
    setMobileAccordion(mobileAccordion === section ? null : section);
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/98 backdrop-blur-md border-b border-[#E5D5AB]/60 font-sans shadow-sm transition-all duration-300">
      {/* 1. Top Moving Ticker Announcement Bar (INFINITE CONTINUOUS LOOP) */}
      <div className="bg-[#F5E5E8] text-[#7A1C2E] text-[11px] font-extrabold py-2.5 overflow-hidden border-b border-[#E8C8CD]/60 relative whitespace-nowrap shadow-xs select-none">
        <div className="flex animate-marquee-scroll whitespace-nowrap">
          <div className="flex items-center gap-10 px-4 uppercase tracking-[0.2em] shrink-0">
            <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-[#7A1C2E]" /> FREE NATIONWIDE EXPRESS DELIVERY ON ORDERS OVER RS. 5,000</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#7A1C2E]" /> CASH ON DELIVERY AVAILABLE ALL OVER PAKISTAN</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><RotateCcw className="w-3.5 h-3.5 text-[#7A1C2E]" /> 7-DAY EASY RETURN & EXCHANGE GUARANTEE</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> 100% BREATHABLE & ORIGINAL COUTURE FABRICS</span>
            <span className="text-[#D4AF37]">✦</span>
          </div>
          {/* Duplicate block for seamless infinite looping */}
          <div className="flex items-center gap-10 px-4 uppercase tracking-[0.2em] shrink-0">
            <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-[#7A1C2E]" /> FREE NATIONWIDE EXPRESS DELIVERY ON ORDERS OVER RS. 5,000</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#7A1C2E]" /> CASH ON DELIVERY AVAILABLE ALL OVER PAKISTAN</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><RotateCcw className="w-3.5 h-3.5 text-[#7A1C2E]" /> 7-DAY EASY RETURN & EXCHANGE GUARANTEE</span>
            <span className="text-[#D4AF37]">✦</span>
            <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> 100% BREATHABLE & ORIGINAL COUTURE FABRICS</span>
            <span className="text-[#D4AF37]">✦</span>
          </div>
        </div>
      </div>

      {/* 2. Main Row: Centered Logo + Left/Right Utilities */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between relative">
        {/* Left Side: Mobile Drawer Trigger & Search */}
        <div className="flex items-center gap-3 w-1/4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden text-[#1C2421] p-1.5 hover:bg-[#F5E5E8] rounded transition-colors"
            aria-label="Open Mobile Menu"
          >
            <Menu className="w-6 h-6 text-[#7A1C2E]" />
          </button>
          <div className="hidden lg:block">
            <PredictiveSearch />
          </div>
        </div>

        {/* Center: BRAND LOGO & TITLE (DEAD CENTER) */}
        <div className="flex justify-center items-center w-2/4 text-center">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="relative h-12 sm:h-14 flex items-center p-1 rounded-sm bg-[#FAF8F5] border border-[#E5D5AB] shadow-xs group-hover:border-[#7A1C2E] transition-colors">
              <img
                src={logoUrl}
                alt={storeName}
                className="h-full w-auto object-contain rounded-sm transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="mt-1 text-center">
              <span className="font-royal text-base sm:text-lg font-bold tracking-[0.25em] text-[#7A1C2E] block uppercase leading-tight group-hover:text-[#5F1321] transition-colors">
                {storeName}
              </span>
              <span className="block text-[8px] uppercase tracking-[0.35em] text-[#D4AF37] font-extrabold -mt-0.5">
                ✦ Modest • Elegant • Timeless ✦
              </span>
            </div>
          </Link>
        </div>

        {/* Right Side: Account, Wishlist, Cart */}
        <div className="flex items-center justify-end gap-3 w-1/4">
          <div className="lg:hidden">
            <PredictiveSearch />
          </div>

          <Link
            href="/wishlist"
            className="text-[#7A1C2E] hover:text-[#5F1321] p-2 transition-colors relative"
            title="Saved Wishlist ♡"
          >
            <Heart className="w-5 h-5 text-[#7A1C2E] hover:scale-110 transition-transform" />
          </Link>

          <Link
            href="/account"
            className="text-[#7A1C2E] hover:text-[#5F1321] p-2 transition-colors hidden sm:block"
            title="Customer Account"
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            href="/cart"
            className="relative p-2 text-[#7A1C2E] hover:text-[#5F1321] transition-colors flex items-center"
            title="Your Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#7A1C2E] text-[#F5E5E8] text-[10px] font-bold rounded-full flex items-center justify-center border border-[#D4AF37]">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* 3. Navigation Bar Row (Desktop) - GUARANTEED ONE SINGLE LINE */}
      <div className="hidden lg:block border-t border-[#E5D5AB]/60 bg-[#FAF8F5]">
        <nav className="max-w-7xl mx-auto px-4 flex items-center justify-center space-x-10 whitespace-nowrap flex-nowrap text-xs font-bold uppercase tracking-[0.22em] text-[#6B7270] py-2.5">
          <Link
            href="/collections/all?newArrival=true"
            className="hover:text-[#7A1C2E] transition-colors font-extrabold text-[#7A1C2E] flex items-center gap-1 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>New In</span>
          </Link>

          {/* HIJABS Mega Menu */}
          <div
            className="relative py-1 cursor-pointer shrink-0"
            onMouseEnter={() => setActiveMegaMenu('hijabs')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link
              href="/collections/hijabs"
              className="flex items-center gap-1.5 hover:text-[#7A1C2E] transition-colors text-[#1C2421] font-bold"
            >
              <span>Hijabs</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
            </Link>

            {activeMegaMenu === 'hijabs' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-[760px] bg-[#FAF8F5] border border-[#E5D5AB] shadow-2xl p-8 grid grid-cols-3 gap-8 z-50 text-left normal-case rounded-sm mt-2">
                <div>
                  <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2 mb-3 flex items-center gap-2">
                    <span className="text-[#D4AF37]">✦</span> By Fabric
                  </h4>
                  <ul className="space-y-2.5 text-xs text-[#6B7270] font-sans">
                    <li><Link href="/collections/hijabs?fabric=chiffon" className="hover:text-[#7A1C2E] transition-colors">Royal Chiffon Hijabs</Link></li>
                    <li><Link href="/collections/hijabs?fabric=modal" className="hover:text-[#7A1C2E] transition-colors">Organic Modal Hijabs</Link></li>
                    <li><Link href="/collections/hijabs?fabric=jersey" className="hover:text-[#7A1C2E] transition-colors">Luxury Premium Jersey</Link></li>
                    <li><Link href="/collections/hijabs?fabric=cotton" className="hover:text-[#7A1C2E] transition-colors">Cotton & Egyptian Lawn</Link></li>
                    <li><Link href="/collections/hijabs?fabric=crinkle" className="hover:text-[#7A1C2E] transition-colors">Crinkle & Saudi Georgette</Link></li>
                    <li><Link href="/collections/hijabs?fabric=silk" className="hover:text-[#7A1C2E] transition-colors">Pure Mulberry Silk</Link></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2 mb-3 flex items-center gap-2">
                    <span className="text-[#D4AF37]">✦</span> By Occasion
                  </h4>
                  <ul className="space-y-2.5 text-xs text-[#6B7270] font-sans">
                    <li><Link href="/collections/hijabs?occasion=everyday" className="hover:text-[#7A1C2E] transition-colors">Everyday Basics</Link></li>
                    <li><Link href="/collections/hijabs?occasion=university" className="hover:text-[#7A1C2E] transition-colors">University & Executive</Link></li>
                    <li><Link href="/collections/hijabs?occasion=formal" className="hover:text-[#7A1C2E] transition-colors">Formal Gala & Soirée</Link></li>
                    <li><Link href="/collections/hijabs?occasion=wedding" className="hover:text-[#7A1C2E] transition-colors">Bridal & Wedding Couture</Link></li>
                    <li><Link href="/collections/hijabs?occasion=prayer" className="hover:text-[#7A1C2E] transition-colors">Velvet Prayer Essentials</Link></li>
                    <li><Link href="/collections/hijabs?occasion=umrah" className="hover:text-[#7A1C2E] transition-colors">Umrah & Hajj Collections</Link></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2 mb-3 flex items-center gap-2">
                    <span className="text-[#D4AF37]">✦</span> By Regal Shade
                  </h4>
                  <ul className="space-y-2.5 text-xs text-[#6B7270] font-sans">
                    <li><Link href="/collections/hijabs?color=black" className="hover:text-[#7A1C2E] transition-colors">Midnight Onyx Black</Link></li>
                    <li><Link href="/collections/hijabs?color=white" className="hover:text-[#7A1C2E] transition-colors">Pure Pearl White & Ivory</Link></li>
                    <li><Link href="/collections/hijabs?color=neutral" className="hover:text-[#7A1C2E] transition-colors">Champagne Nude & Beige</Link></li>
                    <li><Link href="/collections/hijabs?color=brown" className="hover:text-[#7A1C2E] transition-colors">Rich Espresso & Mocha</Link></li>
                    <li><Link href="/collections/hijabs?color=pink" className="hover:text-[#7A1C2E] transition-colors">Light Pink & Mauve</Link></li>
                    <li><Link href="/collections/hijabs?color=maroon" className="hover:text-[#7A1C2E] transition-colors">Imperial Velvet Maroon</Link></li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* NIQABS Mega Menu */}
          <div
            className="relative py-1 cursor-pointer shrink-0"
            onMouseEnter={() => setActiveMegaMenu('niqabs')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link
              href="/collections/niqabs"
              className="flex items-center gap-1.5 hover:text-[#7A1C2E] transition-colors text-[#1C2421] font-bold"
            >
              <span>Niqabs</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
            </Link>

            {activeMegaMenu === 'niqabs' && (
              <div className="absolute top-full left-0 w-72 bg-[#FAF8F5] border border-[#E5D5AB] shadow-2xl p-6 z-50 text-left normal-case space-y-3 rounded-sm mt-2">
                <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2">
                  Saudi Niqab Styles
                </h4>
                <ul className="space-y-2 text-xs text-[#6B7270] font-sans">
                  <li><Link href="/collections/niqabs?style=single" className="hover:text-[#7A1C2E]">Single Layer Lightweight</Link></li>
                  <li><Link href="/collections/niqabs?style=double" className="hover:text-[#7A1C2E]">Double Layer Full Coverage</Link></li>
                  <li><Link href="/collections/niqabs?style=three" className="hover:text-[#7A1C2E]">Three Layer Saudi Veil</Link></li>
                  <li><Link href="/collections/niqabs?style=saudi" className="hover:text-[#7A1C2E]">Authentic Saudi Niqab</Link></li>
                  <li><Link href="/collections/niqabs?style=half" className="hover:text-[#7A1C2E]">Half Elastic Eye-Gap Niqab</Link></li>
                  <li><Link href="/collections/niqabs?style=premium" className="hover:text-[#7A1C2E]">Ultra-Breathable Microfiber</Link></li>
                </ul>
              </div>
            )}
          </div>

          {/* ACCESSORIES */}
          <div
            className="relative py-1 cursor-pointer shrink-0"
            onMouseEnter={() => setActiveMegaMenu('accessories')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link
              href="/collections/accessories"
              className="flex items-center gap-1.5 hover:text-[#7A1C2E] transition-colors text-[#1C2421] font-bold"
            >
              <span>Accessories</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
            </Link>

            {activeMegaMenu === 'accessories' && (
              <div className="absolute top-full left-0 w-72 bg-[#FAF8F5] border border-[#E5D5AB] shadow-2xl p-6 z-50 text-left normal-case space-y-3 rounded-sm mt-2">
                <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2">
                  Luxury Essentials
                </h4>
                <ul className="space-y-2 text-xs text-[#6B7270] font-sans">
                  <li><Link href="/collections/undercaps" className="hover:text-[#7A1C2E]">Organic Cotton Undercaps</Link></li>
                  <li><Link href="/collections/accessories?type=magnets" className="hover:text-[#7A1C2E]">No-Snag Metallic Magnets</Link></li>
                  <li><Link href="/collections/accessories?type=pins" className="hover:text-[#7A1C2E]">Gold Pearl Hijab Pins</Link></li>
                  <li><Link href="/collections/accessories?type=scrunchies" className="hover:text-[#7A1C2E]">Mulberry Silk Scrunchies</Link></li>
                  <li><Link href="/collections/accessories?type=gifting" className="hover:text-[#7A1C2E]">Royal Gifting Box Sets</Link></li>
                </ul>
              </div>
            )}
          </div>

          <Link href="/collections/all" className="hover:text-[#7A1C2E] transition-colors shrink-0 text-[#1C2421] font-bold">
            Collections
          </Link>

          <Link href="/collections/all?bestSeller=true" className="hover:text-[#7A1C2E] transition-colors shrink-0 text-[#1C2421] font-bold">
            Best Sellers
          </Link>
        </nav>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#7A1C2E]/60 backdrop-blur-md lg:hidden">
          <div className="w-4/5 max-w-sm bg-[#FAF8F5] h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto border-r border-[#E5D5AB]">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#E5D5AB] pb-4">
                <div className="flex items-center gap-2">
                  <img src={logoUrl} alt={storeName} className="h-10 w-auto object-contain" />
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-[#7A1C2E] p-1.5">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile Navigation */}
              <nav className="flex flex-col space-y-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#6B7270]">
                <Link
                  href="/collections/all?newArrival=true"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#7A1C2E] font-bold border-b border-[#E5D5AB] flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>New In</span>
                </Link>

                <div className="border-b border-[#E5D5AB] pb-2">
                  <button
                    onClick={() => toggleMobileAccordion('hijabs')}
                    className="w-full py-2 flex items-center justify-between text-[#7A1C2E]"
                  >
                    <span>Hijabs Collection</span>
                    {mobileAccordion === 'hijabs' ? <ChevronDown className="w-4 h-4 text-[#D4AF37]" /> : <ChevronRight className="w-4 h-4 text-[#D4AF37]" />}
                  </button>

                  {mobileAccordion === 'hijabs' && (
                    <div className="pl-4 py-2 space-y-2 text-xs normal-case text-[#6B7270] font-sans">
                      <Link href="/collections/hijabs?fabric=chiffon" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#7A1C2E]">Chiffon Hijabs</Link>
                      <Link href="/collections/hijabs?fabric=modal" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#7A1C2E]">Modal Hijabs</Link>
                      <Link href="/collections/hijabs?fabric=jersey" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-[#7A1C2E]">Jersey Hijabs</Link>
                    </div>
                  )}
                </div>

                <Link href="/collections/niqabs" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-[#E5D5AB]">
                  Niqabs Collection
                </Link>

                <Link href="/collections/accessories" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-[#E5D5AB]">
                  Pins & Accessories
                </Link>

                <Link href="/collections/all?bestSeller=true" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-[#E5D5AB]">
                  Best Sellers
                </Link>

                <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-[#E5D5AB]">
                  My Account
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E5D5AB] text-[11px] text-[#6B7270] text-center space-y-2 font-serif">
              <p>© 2026 {storeName}. Modest • Elegant • Timeless.</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
