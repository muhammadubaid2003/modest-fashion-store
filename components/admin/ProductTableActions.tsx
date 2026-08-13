'use client';

import Link from 'next/link';
import { Edit, Archive, Trash2 } from 'lucide-react';
import { archiveProductAction, deleteProductAction } from '@/actions/productActions';
import { useState } from 'react';

interface ProductTableActionsProps {
  productId: string;
  status: string;
}

export default function ProductTableActions({ productId, status }: ProductTableActionsProps) {
  const [loading, setLoading] = useState(false);

  async function handleArchive() {
    if (!confirm('Are you sure you want to archive this product?')) return;
    setLoading(true);
    await archiveProductAction(productId);
    setLoading(false);
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete or archive this product?')) return;
    setLoading(true);
    const res = await deleteProductAction(productId);
    setLoading(false);
    if (res?.message) {
      alert(res.message);
    }
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Link
        href={`/admin/products/${productId}/edit`}
        className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded transition-colors"
        title="Edit Product"
      >
        <Edit className="w-4 h-4" />
      </Link>

      {status !== 'ARCHIVED' && (
        <button
          onClick={handleArchive}
          disabled={loading}
          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-50 rounded transition-colors"
          title="Archive Product"
        >
          <Archive className="w-4 h-4" />
        </button>
      )}

      <button
        onClick={handleDelete}
        disabled={loading}
        className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
        title="Delete Product"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
