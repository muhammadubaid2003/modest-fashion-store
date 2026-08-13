import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { getSettingsMap } from '@/actions/settingsActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import ProductCard from '@/components/store/ProductCard';
import WhatsAppButton from '@/components/store/WhatsAppButton';
import CollectionSort from '@/components/store/CollectionSort';
import Link from 'next/link';

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    q?: string;
    sort?: string;
    inStock?: string;
    minPrice?: string;
    maxPrice?: string;
    bestSeller?: string;
    newArrival?: string;
  }>;
}) {
  const { slug } = await params;
  const { q, sort, inStock, minPrice, maxPrice, bestSeller, newArrival } = await searchParams;

  const [settings, categories] = await Promise.all([
    getSettingsMap(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const category = slug !== 'all' ? await prisma.category.findUnique({ where: { slug } }) : null;

  const whereClause: any = { status: 'ACTIVE' };

  if (category) {
    whereClause.categoryId = category.id;
  }
  if (q) {
    whereClause.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (bestSeller === 'true') {
    whereClause.bestSeller = true;
  }
  if (newArrival === 'true') {
    whereClause.newArrival = true;
  }
  if (minPrice || maxPrice) {
    whereClause.regularPrice = {};
    if (minPrice) whereClause.regularPrice.gte = Number(minPrice);
    if (maxPrice) whereClause.regularPrice.lte = Number(maxPrice);
  }

  let orderBy: any = { createdAt: 'desc' };
  if (sort === 'price_asc') {
    orderBy = { regularPrice: 'asc' };
  } else if (sort === 'price_desc') {
    orderBy = { regularPrice: 'desc' };
  } else if (sort === 'featured') {
    orderBy = { featured: 'desc' };
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    include: { category: true, images: true, variants: true },
    orderBy,
  });

  const pageTitle = category ? category.name : slug === 'all' ? 'All Modest Collections' : 'Search Results';
  const pageDescription = category?.description || 'Explore our high-grade modest hijabs, niqabs, and essential accessories.';

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header announcementText={settings.announcement_text} storeName={settings.store_name} categories={categories} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 w-full">
        {/* Collection Header */}
        <div className="text-center space-y-2 border-b border-[#EFECE6] pb-8">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#8C8275]">HAYAH Modest Fashion</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1918]">{pageTitle}</h1>
          <p className="text-sm text-[#5C5245] max-w-xl mx-auto">{pageDescription}</p>
        </div>

        {/* Filter & Sorting Bar */}
        <div className="bg-[#F7F4EE] p-4 rounded-sm border border-[#EFECE6] flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider">
            <Link
              href="/collections/all"
              className={`px-3 py-1.5 rounded transition-colors ${
                slug === 'all' ? 'bg-[#1A1918] text-[#FCFBF7]' : 'bg-white text-[#5C5245] hover:text-[#1A1918]'
              }`}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className={`px-3 py-1.5 rounded transition-colors ${
                  slug === cat.slug ? 'bg-[#1A1918] text-[#FCFBF7]' : 'bg-white text-[#5C5245] hover:text-[#1A1918]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Sorting Dropdown */}
          <Suspense fallback={<div className="text-xs text-[#8C8275]">Loading sorting...</div>}>
            <CollectionSort currentSort={sort || 'newest'} />
          </Suspense>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <p className="text-base text-[#5C5245]">No products found in this category matching your filters.</p>
            <Link href="/collections/all" className="inline-block px-6 py-2.5 bg-[#1A1918] text-[#FCFBF7] text-xs font-semibold uppercase tracking-wider">
              Browse All Products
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

      <Footer storeName={settings.store_name} />
      <WhatsAppButton number={settings.whatsapp_number} defaultMessage={settings.whatsapp_message} enabled={settings.whatsapp_enabled !== 'false'} />
    </div>
  );
}
