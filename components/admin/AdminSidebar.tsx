'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  FolderTree,
  Users,
  Bell,
  Settings,
  LogOut,
  X,
  FileText,
  Star,
  Tag,
  RefreshCw,
  ShoppingCart,
  Truck,
  ShieldCheck,
  History,
  Crown,
  Sparkles,
} from 'lucide-react';
import { adminLogoutAction } from '@/actions/authActions';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Abandoned Carts', href: '/admin/abandoned-carts', icon: ShoppingCart },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Discounts', href: '/admin/discounts', icon: Tag },
  { label: 'Returns', href: '/admin/returns', icon: RefreshCw },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Staff Accounts', href: '/admin/staff', icon: ShieldCheck },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: History },
  { label: 'Couriers', href: '/admin/settings/couriers', icon: Truck },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Website Content', href: '/admin/content', icon: FileText },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  logoUrl?: string;
}

export default function AdminSidebar({ isOpen, onClose, logoUrl = '/brand/hijab-un-nisa-logo.jpeg' }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#1C1014] text-[#FFFFFF] border-r border-[#D4AF37]/30 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 shadow-xl ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Header with Hijab Un Nisa Logo */}
      <div className="h-20 flex items-center justify-between px-5 border-b border-[#D4AF37]/30 bg-[#28161C]">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="bg-white p-1 rounded-xs border border-[#D4AF37] shadow-xs">
            <img
              src={logoUrl}
              alt="Hijab Un Nisa"
              className="h-9 w-auto object-contain"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div className="text-left">
            <span className="font-royal text-base font-bold tracking-[0.2em] text-[#F4E2B2] block uppercase leading-tight">
              HIJAB UN NISA
            </span>
            <span className="text-[8px] uppercase tracking-[0.25em] text-[#D4AF37] font-extrabold block">
              ✦ ADMIN ATELIER ✦
            </span>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden text-[#E8D8DA] hover:text-white p-1"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xs text-xs font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'bg-[#7A1C2E] text-[#F4E2B2] border-l-4 border-[#D4AF37] shadow-sm'
                  : 'text-[#E8D8DA] hover:bg-[#28161C] hover:text-[#F4E2B2]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#D4AF37]' : 'text-[#E8D8DA]'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-[#D4AF37]/30 bg-[#28161C]">
        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xs text-xs font-bold uppercase tracking-wider text-[#E8D8DA] hover:bg-[#7A1C2E] hover:text-[#F4E2B2] transition-colors border border-transparent hover:border-[#D4AF37]/40"
          >
            <LogOut className="w-4 h-4 text-[#D4AF37]" />
            <span>LOGOUT ATELIER</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
