import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSettingsMap } from '@/actions/settingsActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer'; import LaunchSections, { ScratchPopup } from '@/components/store/LaunchSections';
import ProductCard from '@/components/store/ProductCard';
import WhatsAppButton from '@/components/store/WhatsAppButton';
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Gift,
  Star,
  Crown,
  CheckCircle2,
  Quote,
  MessageCircle,
} from 'lucide-react';

export default async function HomePage() {
  const [settings, categories, bestSellers, hijabs, niqabs, newArrivals, dbReviews] = await Promise.all([
    getSettingsMap(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      where: { status: 'ACTIVE', bestSeller: true },
      take: 4,
      include: { category: true, images: true, variants: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: { status: 'ACTIVE', category: { slug: 'hijabs' } },
      take: 4,
      include: { category: true, images: true, variants: true },
    }),
    prisma.product.findMany({
      where: { status: 'ACTIVE', category: { slug: 'niqabs' } },
      take: 4,
      include: { category: true, images: true, variants: true },
    }),
    prisma.product.findMany({
      where: { status: 'ACTIVE', newArrival: true },
      take: 4,
      include: { category: true, images: true, variants: true },
    }),
    prisma.review.findMany({
      where: { status: 'APPROVED' },
      take: 3,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const storeName = settings.store_name || 'Hijab Un Nisa';
  const logoUrl = settings.logo_url || '/brand/hijab-un-nisa-logo.jpeg';
  const heroHeading = 'Hijabs';
  const heroSubtitle = ''; const unusedHeroSubtitle = settings.hero_subtitle ||
    '' ||
    '';

  const fabricsList = [
    { name: 'Saudi Georgette', slug: 'chiffon', img: '/products/Change_scarf_color_to_pink_202608081505.jpeg' },
    { name: 'Organic Modal', slug: 'modal', img: '/products/Change_fabric_color_to_mint_202608081505.jpeg' },
    { name: 'Silk', slug: 'jersey', img: '/products/Change_scarf_color_to_grey_202608081505.jpeg' },
    { name: 'Chiffon Georgette', slug: 'cotton', img: '/products/Change_scarf_color_to_olive_202608081505.jpeg' },
  ];

  const colorSwatches = [
    { name: 'Soft Light Pink', hex: '#F5E5E8', filter: 'light-pink' },
    { name: 'Pearl Ivory', hex: '#F4E2B2', filter: 'white' },
    { name: 'Champagne Nude', hex: '#E5D5AB', filter: 'beige' },
    { name: 'Dusty Rose', hex: '#C08289', filter: 'dusty-rose' },
    { name: 'Rose Mauve', hex: '#973C4D', filter: 'mauve' },
    { name: 'Velvet Maroon', hex: '#7A1C2E', filter: 'maroon' },
  ];

  // Guaranteed Hijabs for High Contrast Social Proof
  const reviews: any[] = [] as any[]; const unusedReviews = dbReviews.length > 0 ? dbReviews : [
    {
      id: '1',
      rating: 5,
      title: 'Breathtaking Chiffon Drape & Feel',
      comment: 'The chiffon quality is so soft and non-slip! The delivery to Lahore was super fast and Cash on Delivery was seamless.',
      customerName: 'Zainab Fatima',
      city: 'Lahore',
      isVerifiedPurchase: true,
    },
    {
      id: '2',
      rating: 5,
      title: 'Saudi Niqab Breathability Perfection',
      comment: 'Finally found an authentic breathable Saudi niqab in Pakistan. Extremely lightweight, completely opaque, and comfortable for daily wear.',
      customerName: 'Amina Siddiqui',
      city: 'Karachi',
      isVerifiedPurchase: true,
    },
    {
      id: '3',
      rating: 5,
      title: 'Exquisite Packaging & Gold Magnet Pin',
      comment: 'The magnetic hijab pins hold all day without ruining the delicate fabric. Beautifully packaged with great love & care!',
      customerName: 'Hadiya Noor',
      city: 'Islamabad',
      isVerifiedPurchase: true,
    },
  ];

  const whatsappNumber = '923304099218';
  const cleanWaNum = whatsappNumber.replace(/[^0-9]/g, '');
  const formattedWaNum = cleanWaNum.startsWith('92') ? cleanWaNum : '92' + cleanWaNum.replace(/^0/, '');
  const waDiscountText = encodeURIComponent("Assalamu Alaikum! I would like to join the Royal Private List and receive my 10% welcome discount code.");
  const waUrl = `https://wa.me/${formattedWaNum}?text=${waDiscountText}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C2421] font-sans scroll-smooth">
      <Header
        announcementText={'HIJABS · WhatsApp 0330 4099218 · Instagram @hijab_un_nisa678'}
        storeName={storeName}
        logoUrl={logoUrl}
        categories={categories}
      />

      {/* TOP HERO PROMOTIONAL BANNER UNDER NAVIGATION - 100% FULL WIDTH EDGE-TO-EDGE */}
      <section className="w-full overflow-hidden border-b-2 border-[#E8C8CD]">
        <div className="w-full relative overflow-hidden group">
          <img
            src="/banner/hero-banner.png"
            alt="Hijab Un Nisa Royal Collection Banner"
            className="w-full h-[180px] sm:h-[320px] lg:h-[520px] object-cover object-[center_38%] block group-hover:scale-[1.01] transition-transform duration-700"
          />
        </div>
      </section>

      <main className="flex-1 space-y-20 pb-24"><ScratchPopup /><LaunchSections />
        {/* 1. Light Pink & Royal Hero Section */}
        <section className="relative bg-gradient-to-b from-[#F5E5E8]/70 via-[#FAF8F5] to-[#FAF8F5] border-b border-[#E8C8CD]/50 overflow-hidden py-16 lg:py-24">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center px-4 sm:px-6 lg:px-8">
            <div className="lg:col-span-5 space-y-6 text-center lg:text-left z-10 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F5E5E8] border border-[#E8C8CD] rounded-full text-[11px] font-bold text-[#7A1C2E] tracking-[0.25em] uppercase shadow-xs">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>HIJABS</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#7A1C2E] leading-[1.1] tracking-tight">
                {heroHeading}
              </h1>

              <p className="text-base text-[#1C2421] font-medium leading-relaxed max-w-md mx-auto lg:mx-0">
                {heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-3">
                <Link
                  href="/collections/hijabs"
                  className="px-9 py-4 bg-[#7A1C2E] text-[#F4E2B2] font-bold text-xs uppercase tracking-[0.25em] hover:bg-[#5F1321] transition-all text-center rounded-xs shadow-md border border-[#D4AF37]/50 flex items-center justify-center gap-2 hover:scale-105 transform duration-300"
                >
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>EXPLORE HIJABS</span>
                </Link>
                <Link
                  href="/collections/niqabs"
                  className="px-9 py-4 border-2 border-[#7A1C2E] text-[#7A1C2E] font-extrabold text-xs uppercase tracking-[0.25em] hover:bg-[#7A1C2E] hover:text-[#F4E2B2] transition-all text-center rounded-xs hover:scale-105 transform duration-300 bg-white"
                >
                  SHOP NIQABS
                </Link>
              </div>
            </div>

            {/* High-Fashion Visual Container */}
            <div className="lg:col-span-7 relative aspect-[16/10] bg-[#FAF8F5] rounded-xs overflow-hidden border-2 border-[#E8C8CD] shadow-2xl flex items-center justify-center p-6 group animate-fade-in-up">
              <img
                src="/products/Change_scarf_color_to_mauve_202608081505.jpeg"
                alt="Hijab Un Nisa Official Model"
                className="w-full h-full object-cover rounded-sm transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-[#F5E5E8]/98 backdrop-blur-md p-5 border border-[#E8C8CD] flex justify-between items-center rounded-xs shadow-xl">
                <div>
                  <p className="font-royal text-sm font-bold text-[#7A1C2E] tracking-wider uppercase">Royal Hijab & Niqab Collection</p>
                  <p className="text-xs text-[#1C2421] font-medium">Non-Slip Saudi Georgette, Organic Modal & Silk</p>
                </div>
                <Link href="/collections/hijabs" className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7A1C2E] hover:underline flex items-center gap-1">
                  Discover ✦
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Benefit Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-[#E8C8CD] bg-[#F5E5E8]/50 rounded-xs px-6">
            <div className="flex items-center gap-3.5 p-2 transition-transform duration-300 hover:-translate-y-1">
              <Truck className="w-7 h-7 text-[#7A1C2E] flex-shrink-0" />
              <div>
                <h4 className="font-royal font-bold text-xs uppercase tracking-wider text-[#7A1C2E]">WhatsApp Orders</h4>
                <p className="text-xs text-[#1C2421] font-medium">0330 4099218</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-2 transition-transform duration-300 hover:-translate-y-1">
              <ShieldCheck className="w-7 h-7 text-[#7A1C2E] flex-shrink-0" />
              <div>
                <h4 className="font-royal font-bold text-xs uppercase tracking-wider text-[#7A1C2E]">Cash On Delivery</h4>
                <p className="text-xs text-[#1C2421] font-medium">Secure door-step payment</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-2 transition-transform duration-300 hover:-translate-y-1">
              <RotateCcw className="w-7 h-7 text-[#7A1C2E] flex-shrink-0" />
              <div>
                <h4 className="font-royal font-bold text-xs uppercase tracking-wider text-[#7A1C2E]">Instagram</h4>
                <p className="text-xs text-[#1C2421] font-medium">@hijab_un_nisa678</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-2 transition-transform duration-300 hover:-translate-y-1">
              <Crown className="w-7 h-7 text-[#B88E4C] flex-shrink-0" />
              <div>
                <h4 className="font-royal font-bold text-xs uppercase tracking-wider text-[#7A1C2E]">Haute Fabrics</h4>
                <p className="text-xs text-[#1C2421] font-medium">100% Breathable & Non-Slip</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Shop by Category */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E] bg-[#F5E5E8] px-3.5 py-1 rounded-full border border-[#E8C8CD]">Curated Atelier</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#7A1C2E] pt-1">Find Your Signature Style</h2>
            <p className="text-sm text-[#1C2421] font-medium">Timeless modest essentials tailored for every occasion.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group relative aspect-[4/5] bg-[#FAF8F5] rounded-xs overflow-hidden border border-[#E8C8CD] block shadow-xs hover:border-[#7A1C2E] royal-hover-glow"
              >
                <img
                  src={
                    cat.slug === 'hijabs'
                      ? '/products/Change_scarf_color_to_mauve_202608081505.jpeg'
                      : cat.slug === 'niqabs'
                      ? '/products/Change_scarf_color_to_camel_202608081505.jpeg'
                      : cat.slug === 'undercaps'
                      ? '/products/Change_scarf_color_to_olive_202608081505.jpeg'
                      : '/products/Change_scarf_color_to_blue_202608081505.jpeg'
                  }
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#7A1C2E]/95 via-[#7A1C2E]/30 to-transparent flex flex-col justify-end p-6">
                  <h3 className="font-serif font-bold text-2xl text-[#FAF8F5]">{cat.name}</h3>
                  <span className="text-xs text-[#F4E2B2] font-extrabold tracking-[0.25em] uppercase mt-1 flex items-center gap-1.5">
                    Explore Atelier <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. New Arrivals */}
        {newArrivals.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-end border-b border-[#E8C8CD] pb-4">
              <div>
                <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E]">Couture '26</span>
                <h2 className="font-serif text-3xl font-bold text-[#7A1C2E]">New Arrivals</h2>
                <p className="text-sm text-[#1C2421] font-medium">Freshly crafted royal pieces to fall in love with.</p>
              </div>
              <Link
                href="/collections/all?newArrival=true"
                className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#7A1C2E] hover:underline mt-2 sm:mt-0 flex items-center gap-1"
              >
                <span>View Full Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* 5. Main Campaign Banner */}
        <section className="bg-gradient-to-r from-[#F5E5E8] via-[#FAF8F5] to-[#F5E5E8] text-[#1C2421] py-20 border-y border-[#E8C8CD] relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="aspect-[4/3] bg-[#FAF8F5] rounded-xs overflow-hidden border border-[#E8C8CD] shadow-2xl royal-hover-glow">
              <img
                src="/products/Change_scarf_color_to_lavender_202608081505.jpeg"
                alt="Everyday Elegance Hijabs"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-6 text-left">
              <span className="text-xs uppercase tracking-[0.35em] font-extrabold text-[#7A1C2E]">LIGHT PINK & COUTURE</span>
              <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#7A1C2E] leading-tight">
                Graceful Everyday Draping
              </h2>
              <p className="text-base text-[#1C2421] font-medium leading-relaxed">
                Hand-finished hijabs tailored to drape with weightless elegance. Breathable Georgette chiffon, organic modal, and Egyptian lawn engineered for zero slip and pin-free convenience.
              </p>
              <Link
                href="/collections/hijabs"
                className="inline-block px-9 py-4 bg-[#7A1C2E] text-[#F4E2B2] font-bold text-xs uppercase tracking-[0.25em] hover:bg-[#5F1321] transition-all rounded-xs shadow-md border border-[#D4AF37]/50 hover:scale-105 transform duration-300"
              >
                EXPLORE HIJABS ATELIER
              </Link>
            </div>
          </div>
        </section>

        {/* 6. Shop Hijabs By Fabric */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E]">Texture & Craft</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#7A1C2E]">Select By Fabric</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {fabricsList.map((fab) => (
              <Link
                key={fab.slug}
                href={`/collections/hijabs?fabric=${fab.slug}`}
                className="group relative aspect-[4/5] bg-[#FAF8F5] rounded-xs overflow-hidden border border-[#E8C8CD] block shadow-xs hover:border-[#7A1C2E] royal-hover-glow"
              >
                <img
                  src={fab.img}
                  alt={fab.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#7A1C2E]/90 via-transparent to-transparent flex flex-col justify-end p-6">
                  <h3 className="font-serif font-bold text-xl text-[#FAF8F5]">{fab.name}</h3>
                  <span className="text-xs text-[#F4E2B2] font-bold tracking-[0.2em] uppercase mt-1">
                    Shop {fab.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Niqab Campaign */}
        <section className="bg-[#7A1C2E] text-[#FAF8F5] py-20 border-y border-[#D4AF37]/40 shadow-inner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-left">
              <span className="text-xs uppercase tracking-[0.35em] font-extrabold text-[#F4E2B2]">SAUDI VEIL COUTURE</span>
              <h2 className="font-serif text-4xl sm:text-5xl font-bold leading-tight text-[#FAF8F5]">
                Regal Veil & Coverage
              </h2>
              <p className="text-base text-[#F4E2B2] font-medium leading-relaxed">
                Breathable Saudi niqabs designed for all-day comfort. Crafted with lightweight skin-touch microfiber for absolute opacity and smooth air passage.
              </p>
              <Link
                href="/collections/niqabs"
                className="inline-block px-9 py-4 bg-[#F5E5E8] text-[#7A1C2E] font-bold text-xs uppercase tracking-[0.25em] hover:bg-[#E8C8CD] transition-all rounded-xs shadow-md border border-[#E8C8CD] hover:scale-105 transform duration-300"
              >
                DISCOVER SAUDI NIQABS
              </Link>
            </div>

            <div className="aspect-[4/3] bg-[#FAF8F5] rounded-xs overflow-hidden border border-[#D4AF37]/50 shadow-2xl royal-hover-glow">
              <img
                src="/products/Change_scarf_color_to_tan_202608081505.jpeg"
                alt="Niqab Collection"
                className="w-full h-full object-cover opacity-95"
              />
            </div>
          </div>
        </section>

        {/* 8. Special Gifting Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#F5E5E8]/90 border-2 border-[#E8C8CD] p-8 md:p-14 grid grid-cols-1 md:grid-cols-2 gap-10 items-center rounded-xs shadow-sm">
            <div className="space-y-5">
              <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E] flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#D4AF37]" />
                <span>DEALS</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#7A1C2E]">Hijab Deals</h2>
              <p className="text-base text-[#1C2421] font-medium leading-relaxed">
                Wow Deal Rs 600 · Starter Rs 999 · December Rs 1,199 · Teen Rs 1,499 · Family Set Rs 1,999. Order on WhatsApp: 0330 4099218.
              </p>
              <Link
                href="/collections/accessories?type=gifting"
                className="inline-block px-8 py-4 bg-[#7A1C2E] text-[#F4E2B2] text-xs font-bold uppercase tracking-[0.25em] hover:bg-[#5F1321] transition-all rounded-xs shadow-md border border-[#D4AF37] hover:scale-105 transform duration-300"
              >
                ORDER ON WHATSAPP ✦
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square bg-white p-5 border border-[#E8C8CD] flex flex-col justify-center items-center text-center space-y-2 rounded-xs shadow-xs royal-hover-glow">
                <Sparkles className="w-7 h-7 text-[#D4AF37]" />
                <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-wider">Wow Deal — Rs 600</h4>
                <span className="text-xs text-[#1C2421] font-semibold">1 Hijab + 1 Niqab + 1 Ball Pin packet + 1 Scrunchie</span>
              </div>
              <div className="aspect-square bg-white p-5 border border-[#E8C8CD] flex flex-col justify-center items-center text-center space-y-2 rounded-xs shadow-xs royal-hover-glow">
                <Crown className="w-7 h-7 text-[#7A1C2E]" />
                <h4 className="font-royal font-bold text-xs text-[#7A1C2E] uppercase tracking-wider">MAGNET PIN — RS 350</h4>
                <span className="text-xs text-[#1C2421] font-semibold">Ball Pins: Golden / Black / Multi</span>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Best Sellers */}
        {bestSellers.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-end border-b border-[#E8C8CD] pb-4">
              <div>
                <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E]">Client Favorites ✦</span>
                <h2 className="font-serif text-3xl font-bold text-[#7A1C2E]">Most Loved</h2>
                <p className="text-sm text-[#1C2421] font-medium">Our most requested royal essential pieces.</p>
              </div>
              <Link
                href="/collections/all?bestSeller=true"
                className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#7A1C2E] hover:underline mt-2 sm:mt-0 flex items-center gap-1"
              >
                <span>Shop All Favorites</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* 10. Palette Swatches */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-[0.3em] font-extrabold text-[#7A1C2E]">Haute Palette</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#7A1C2E]">Find Your Royal Shade</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {colorSwatches.map((color) => (
              <Link
                key={color.name}
                href={`/collections/all?color=${color.filter}`}
                className="p-4 bg-white border border-[#E8C8CD] rounded-xs flex flex-col items-center gap-2.5 hover:border-[#7A1C2E] transition-all text-center group shadow-xs hover:shadow-md hover:-translate-y-1 transform duration-300"
              >
                <span
                  className="w-9 h-9 rounded-full border-2 border-[#D4AF37]/50 shadow-inner group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-[10px] font-extrabold text-[#7A1C2E] uppercase tracking-wider">{color.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 11. Hijabs / Saudi Georgette · Organic Modal · Silk */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-[#F5E5E8] border border-[#E8C8CD] px-4 py-1 rounded-full text-xs uppercase tracking-[0.25em] font-extrabold text-[#7A1C2E]">
              <Quote className="w-3.5 h-3.5 text-[#7A1C2E]" />
              <span>Hijabs</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#7A1C2E] pt-1">
              Saudi Georgette · Organic Modal · Silk
            </h2>
            <p className="text-sm sm:text-base text-[#1C2421] font-semibold">
              WhatsApp: 0330 4099218 · Instagram: @hijab_un_nisa678
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-7 rounded-xs border-2 border-[#E8C8CD] shadow-sm space-y-4 royal-hover-glow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex text-[#D4AF37] gap-1">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-[#D4AF37] text-[#D4AF37]" />
                    ))}
                  </div>

                  <h3 className="font-serif font-bold text-xl text-[#7A1C2E] leading-snug">
                    {rev.title}
                  </h3>

                  <p className="text-sm text-[#1F1417] leading-relaxed font-sans font-medium">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E8C8CD] flex items-center justify-between mt-4">
                  <span className="font-extrabold text-xs text-[#7A1C2E] tracking-wide">
                    — {rev.customerName} <span className="text-[#1C2421] font-semibold">({(rev as any).city || 'Pakistan'})</span>
                  </span>

                  {rev.isVerifiedPurchase && (
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-300 font-sans font-bold text-[10px] px-2 py-0.5 rounded-xs flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Verified
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 12. JOIN THE ROYAL PRIVATE LIST (MESSAGE BOX + JOIN LIST & WHATSAPP BUTTONS) */}
        <section className="bg-[#F5E5E8] text-[#1C2421] py-20 border-t-2 border-[#E8C8CD]">
          <div className="max-w-2xl mx-auto px-4 text-center space-y-6">
            <Crown className="w-10 h-10 text-[#D4AF37] mx-auto animate-float-slow" />
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#7A1C2E]">
              Join The Royal Private List
            </h2>
            <p className="text-sm sm:text-base text-[#1C2421] font-medium leading-relaxed max-w-xl mx-auto">
              Be the first to receive private invitations for new couture drops, limited shades, and instant 10% welcome discount. Send us your inquiry or message directly!
            </p>

            <form className="space-y-4 pt-2 text-left bg-white p-6 sm:p-8 rounded-xs border-2 border-[#E8C8CD] shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#7A1C2E] mb-1.5">
                    Email Address <span className="text-[#7A1C2E]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8C8CD] text-[#1C2421] text-xs font-semibold focus:outline-none focus:border-[#7A1C2E] rounded-xs shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#7A1C2E] mb-1.5">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 0300 1234567"
                    className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8C8CD] text-[#1C2421] text-xs font-semibold focus:outline-none focus:border-[#7A1C2E] rounded-xs shadow-xs"
                  />
                </div>
              </div>

              {/* Message Box */}
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#7A1C2E] mb-1.5">
                  Message & Custom Inquiry Box
                </label>
                <textarea
                  rows={3}
                  placeholder="Type your custom message, fabric question, color request, or 10% discount inquiry here..."
                  className="w-full px-4 py-3 bg-[#FAF8F5] border border-[#E8C8CD] text-[#1C2421] text-xs font-semibold focus:outline-none focus:border-[#7A1C2E] rounded-xs shadow-xs resize-none"
                ></textarea>
              </div>

              {/* Side-by-Side Action Buttons: JOIN LIST ✦ & WHATSAPP CONCIERGE 💬 */}
              <div className="flex flex-col sm:flex-row gap-3.5 pt-3">
                <button
                  type="submit"
                  className="flex-1 px-6 py-4 bg-[#7A1C2E] text-[#F4E2B2] text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-[#5F1321] transition-all rounded-xs border border-[#D4AF37]/50 shadow-md flex items-center justify-center gap-2 hover:scale-105 transform duration-300"
                >
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>JOIN LIST ✦</span>
                </button>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-6 py-4 bg-[#25D366] text-white text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-[#20bd5a] transition-all rounded-xs shadow-md flex items-center justify-center gap-2 hover:scale-105 transform duration-300 border border-emerald-600"
                >
                  <MessageCircle className="w-4 h-4 fill-white text-white" />
                  <span>WHATSAPP CONCIERGE</span>
                </a>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer storeName={storeName} />
      <WhatsAppButton
        number={'923304099218'}
        defaultMessage={settings.whatsapp_message}
        enabled={settings.whatsapp_enabled !== 'false'}
      />
    </div>
  );
}
