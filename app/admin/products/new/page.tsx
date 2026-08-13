import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';

export default async function NewProductPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Add New Product</h1>
        <p className="text-sm text-stone-500">Create a new modest fashion product, images, and variants</p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
