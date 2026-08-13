import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Search, Edit, Archive, Trash2, Package } from 'lucide-react';
import ProductTableActions from '@/components/admin/ProductTableActions';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const { q, category, status } = await searchParams;

  const categories = await prisma.category.findMany();

  const whereClause: any = {};
  if (q) {
    whereClause.OR = [
      { name: { contains: q } },
      { sku: { contains: q } },
    ];
  }
  if (category) {
    whereClause.categoryId = category;
  }
  if (status) {
    whereClause.status = status;
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' }, take: 1 },
      variants: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-stone-900">Products Catalog</h1>
          <p className="text-sm text-stone-500">Manage catalog, prices, images, and variants</p>
        </div>
        <Link
          href="/admin/products/new"
          className="px-4 py-2.5 bg-stone-900 text-amber-100 hover:bg-stone-800 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-stone-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        <form className="flex-1 w-full flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search product name or SKU..."
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-md text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <select
            name="category"
            defaultValue={category || ''}
            className="py-2 px-3 bg-stone-50 border border-stone-200 rounded-md text-sm text-stone-700"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            name="status"
            defaultValue={status || ''}
            className="py-2 px-3 bg-stone-50 border border-stone-200 rounded-md text-sm text-stone-700"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="DRAFT">DRAFT</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-medium rounded-md"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wider">
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Regular Price</th>
                <th className="py-3 px-4">Sale Price</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-stone-500">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const mainImage = p.images[0]?.url || 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80';
                  const totalStock = p.variants.reduce((acc, v) => acc + v.stockQuantity, 0);

                  return (
                    <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="w-12 h-14 relative bg-stone-100 rounded overflow-hidden border border-stone-200 flex items-center justify-center">
                          <img
                            src={mainImage}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <Link href={`/admin/products/${p.id}/edit`} className="font-semibold text-stone-900 hover:underline">
                            {p.name}
                          </Link>
                          <div className="flex gap-1.5 mt-0.5">
                            {p.featured && <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">Featured</span>}
                            {p.bestSeller && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">Best Seller</span>}
                            {p.newArrival && <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-semibold">New</span>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-stone-600">{p.sku}</td>
                      <td className="py-3 px-4 text-stone-600">{p.category.name}</td>
                      <td className="py-3 px-4 font-medium">Rs. {p.regularPrice.toLocaleString()}</td>
                      <td className="py-3 px-4 text-emerald-700 font-medium">
                        {p.salePrice ? `Rs. ${p.salePrice.toLocaleString()}` : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-xs ${
                            totalStock === 0
                              ? 'bg-red-100 text-red-800'
                              : totalStock <= 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-stone-100 text-stone-800'
                          }`}
                        >
                          {totalStock} ({p.variants.length} vars)
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-bold ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'DRAFT'
                              ? 'bg-stone-200 text-stone-700'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <ProductTableActions productId={p.id} status={p.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
