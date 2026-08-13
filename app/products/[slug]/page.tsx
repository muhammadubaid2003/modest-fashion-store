import { prisma } from '@/lib/prisma';
import { getSettingsMap } from '@/actions/settingsActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import ProductDetailView from '@/components/store/ProductDetailView';
import ProductCard from '@/components/store/ProductCard';
import WhatsAppButton from '@/components/store/WhatsAppButton';
import { notFound } from 'next/navigation';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [settings, categories, product] = await Promise.all([
    getSettingsMap(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        variants: true,
        reviews: { orderBy: { createdAt: 'desc' } },
      },
    }),
  ]);

  if (!product || product.status !== 'ACTIVE') {
    notFound();
  }

  // Fetch related products in same category
  const relatedProducts = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
    include: { category: true, images: true, variants: true },
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header announcementText={settings.announcement_text} storeName={settings.store_name} categories={categories} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 w-full">
        <ProductDetailView product={product} whatsappNumber={settings.whatsapp_number || '923001234567'} />

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-[#EFECE6] pt-12 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#1A1918]">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer storeName={settings.store_name} />
      <WhatsAppButton number={settings.whatsapp_number} defaultMessage={settings.whatsapp_message} enabled={settings.whatsapp_enabled !== 'false'} />
    </div>
  );
}
