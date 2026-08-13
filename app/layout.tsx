import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cartContext';

export const metadata: Metadata = {
  title: 'HIJAB UN NISA | Royal Modest Couture & Luxury Hijabs',
  description: 'Experience haute couture modesty with hand-crafted chiffon hijabs, royal Saudi niqabs, silk undercaps, and gold-trimmed modest essentials.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans bg-[#FAF8F5] text-[#1C2421]" suppressHydrationWarning>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
