'use client';

import { Menu, Bell, Search, Crown, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface AdminHeaderProps {
  onMenuToggle?: () => void;
  unreadNotificationsCount?: number;
  adminName?: string;
}

export default function AdminHeader({
  onMenuToggle,
  unreadNotificationsCount = 0,
  adminName = 'System Admin',
}: AdminHeaderProps) {
  return (
    <header className="h-16 bg-[#FAF8F5] border-b border-[#E5D5AB] px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 shadow-xs font-sans">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={onMenuToggle}
          className="md:hidden text-[#7A1C2E] hover:text-[#5F1321] p-2 rounded-md hover:bg-[#F5E5E8]"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Input */}
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A1C2E]" />
          <input
            type="text"
            placeholder="Search orders, products, customers..."
            className="w-full pl-9 pr-4 py-1.5 bg-white border border-[#E8C8CD] rounded-xs text-xs font-medium focus:outline-none focus:border-[#7A1C2E] text-[#1C2421] placeholder-[#6B7270] shadow-xs"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* View Storefront Link */}
        <Link
          href="/"
          target="_blank"
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-[#F5E5E8] border border-[#E8C8CD] rounded-xs text-xs font-extrabold text-[#7A1C2E] hover:bg-[#7A1C2E] hover:text-[#F4E2B2] transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>VIEW STOREFRONT ↗</span>
        </Link>

        {/* Notification Bell */}
        <Link
          href="/admin/notifications"
          className="relative p-2 text-[#7A1C2E] hover:text-[#5F1321] hover:bg-[#F5E5E8] rounded-full transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-[#7A1C2E] text-[#F4E2B2] text-[10px] font-extrabold rounded-full flex items-center justify-center border border-[#D4AF37]">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </Link>

        {/* Profile Avatar */}
        <div className="flex items-center gap-3 pl-3 border-l border-[#E5D5AB]">
          <div className="w-9 h-9 rounded-full bg-[#7A1C2E] text-[#F4E2B2] font-bold text-xs flex items-center justify-center border border-[#D4AF37] shadow-xs">
            {adminName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </div>
          <div className="hidden sm:block text-left">
            <span className="text-xs font-extrabold text-[#7A1C2E] block leading-tight">{adminName}</span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#B88E4C] block">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
