'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Upload, Star, MoveUp, MoveDown, AlertCircle } from 'lucide-react';
import { createProductAction, updateProductAction } from '@/actions/productActions';
import { uploadProductImage } from '@/services/imageUpload';

interface Category {
  id: string;
  name: string;
}

interface ProductVariantInput {
  id?: string;
  sku: string;
  color: string;
  fabric: string;
  size: string;
  priceOverride?: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  status: 'ACTIVE' | 'INACTIVE';
}

interface ProductFormProps {
  categories: Category[];
  initialProduct?: any;
}

export default function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || '');
  const [slug, setSlug] = useState(initialProduct?.slug || '');
  const [sku, setSku] = useState(initialProduct?.sku || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || categories[0]?.id || '');
  const [shortDescription, setShortDescription] = useState(initialProduct?.shortDescription || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [regularPrice, setRegularPrice] = useState<number>(initialProduct?.regularPrice || 1290);
  const [salePrice, setSalePrice] = useState<number | ''>(initialProduct?.salePrice || '');
  const [costPrice, setCostPrice] = useState<number | ''>(initialProduct?.costPrice || '');
  const [status, setStatus] = useState<'ACTIVE' | 'DRAFT' | 'ARCHIVED'>(initialProduct?.status || 'ACTIVE');

  const [featured, setFeatured] = useState<boolean>(initialProduct?.featured || false);
  const [bestSeller, setBestSeller] = useState<boolean>(initialProduct?.bestSeller || false);
  const [newArrival, setNewArrival] = useState<boolean>(initialProduct?.newArrival || false);

  const [images, setImages] = useState<string[]>(
    initialProduct?.images?.map((i: any) => i.url) || [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    ]
  );
  const [newImageUrl, setNewImageUrl] = useState('');

  const [variants, setVariants] = useState<ProductVariantInput[]>(
    initialProduct?.variants?.map((v: any) => ({
      id: v.id,
      sku: v.sku,
      color: v.color,
      fabric: v.fabric,
      size: v.size,
      priceOverride: v.priceOverride,
      stockQuantity: v.stockQuantity,
      lowStockThreshold: v.lowStockThreshold,
      status: v.status,
    })) || [
      {
        sku: `${sku || 'HJ-SKU'}-BLK`,
        color: 'Black',
        fabric: 'Chiffon',
        size: 'Standard (180x70cm)',
        stockQuantity: 10,
        lowStockThreshold: 5,
        status: 'ACTIVE',
      },
    ]
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Auto-generate slug & variant SKUs from name if creating
  function handleNameChange(val: string) {
    setName(val);
    if (!isEditing) {
      const generatedSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setSlug(generatedSlug);
      const generatedSku = val.split(' ').map(w => w[0]).join('').toUpperCase() + '-BASE';
      setSku(generatedSku);
    }
  }

  // Handle file upload
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const res = await uploadProductImage(files[i]);
        setImages((prev) => [...prev, res.url]);
      }
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleAddImageUrl() {
    if (!newImageUrl.trim()) return;
    setImages((prev) => [...prev, newImageUrl.trim()]);
    setNewImageUrl('');
  }

  function handleRemoveImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSetFeaturedImage(index: number) {
    setImages((prev) => {
      const copy = [...prev];
      const target = copy.splice(index, 1)[0];
      copy.unshift(target);
      return copy;
    });
  }

  // Variant helper functions
  function handleAddVariant() {
    const newVarSku = `${sku || 'SKU'}-${variants.length + 1}`;
    setVariants((prev) => [
      ...prev,
      {
        sku: newVarSku,
        color: 'New Color',
        fabric: 'Chiffon',
        size: 'Standard',
        stockQuantity: 5,
        lowStockThreshold: 5,
        status: 'ACTIVE',
      },
    ]);
  }

  function handleRemoveVariant(index: number) {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }

  function updateVariantField(index: number, field: keyof ProductVariantInput, value: any) {
    setVariants((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (images.length === 0) {
      setError('Please add at least one product image');
      setSubmitting(false);
      return;
    }

    if (variants.length === 0) {
      setError('Please add at least one product variant');
      setSubmitting(false);
      return;
    }

    const payload = {
      id: initialProduct?.id,
      name,
      slug,
      sku,
      categoryId,
      shortDescription,
      description,
      regularPrice: Number(regularPrice),
      salePrice: salePrice === '' ? null : Number(salePrice),
      costPrice: costPrice === '' ? null : Number(costPrice),
      status,
      featured,
      bestSeller,
      newArrival,
      images,
      variants: variants.map((v) => ({
        ...v,
        priceOverride: v.priceOverride ? Number(v.priceOverride) : null,
        stockQuantity: Number(v.stockQuantity),
        lowStockThreshold: Number(v.lowStockThreshold),
      })),
    };

    const res = isEditing
      ? await updateProductAction(initialProduct.id, payload)
      : await createProductAction(payload);

    if (res?.success) {
      router.push('/admin/products');
      router.refresh();
    } else {
      setError(res?.error || 'Operation failed');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl">
      {error && (
        <div className="p-4 bg-red-950/20 border border-red-800 text-red-800 rounded-md text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Primary Details Card */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-stone-900 border-b border-stone-100 pb-3">
          1. Basic Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Premium Chiffon Hijab — Black"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">URL Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm font-mono text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Base Product SKU *</label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm font-mono text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Short Summary *</label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Brief 1-sentence product highlight..."
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Full Description *</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed fabric specs, dimensions, care instructions..."
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
          />
        </div>
      </div>

      {/* 2. Pricing & Status Card */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-stone-900 border-b border-stone-100 pb-3">
          2. Pricing & Badges
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Regular Price (PKR) *</label>
            <input
              type="number"
              required
              min={1}
              value={regularPrice}
              onChange={(e) => setRegularPrice(Number(e.target.value))}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Sale Price (PKR Optional)</label>
            <input
              type="number"
              min={0}
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="e.g. 1190"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Cost Price (PKR Internal)</label>
            <input
              type="number"
              min={0}
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="e.g. 650"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">Catalog Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            >
              <option value="ACTIVE">ACTIVE (Visible)</option>
              <option value="DRAFT">DRAFT (Hidden)</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="featured"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 text-stone-900 rounded border-stone-300"
            />
            <label htmlFor="featured" className="text-sm text-stone-800 font-medium cursor-pointer">
              Featured Product
            </label>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="bestSeller"
              checked={bestSeller}
              onChange={(e) => setBestSeller(e.target.checked)}
              className="w-4 h-4 text-stone-900 rounded border-stone-300"
            />
            <label htmlFor="bestSeller" className="text-sm text-stone-800 font-medium cursor-pointer">
              Best Seller
            </label>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="newArrival"
              checked={newArrival}
              onChange={(e) => setNewArrival(e.target.checked)}
              className="w-4 h-4 text-stone-900 rounded border-stone-300"
            />
            <label htmlFor="newArrival" className="text-sm text-stone-800 font-medium cursor-pointer">
              New Arrival
            </label>
          </div>
        </div>
      </div>

      {/* 3. Product Media Gallery */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="text-lg font-bold font-serif text-stone-900">
            3. Product Images Gallery ({images.length})
          </h2>
          <span className="text-xs text-stone-500">First image is featured thumbnail</span>
        </div>

        {/* Upload Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-amber-100 hover:bg-stone-800 rounded text-sm font-semibold cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Image File'}</span>
            <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
          </label>

          <div className="flex-1 flex gap-2">
            <input
              type="url"
              placeholder="Or paste external image URL..."
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              className="flex-1 px-3 py-2 bg-stone-50 border border-stone-200 rounded text-sm text-stone-900"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 text-sm font-medium rounded"
            >
              Add URL
            </button>
          </div>
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 pt-2">
          {images.map((url, idx) => (
            <div
              key={idx}
              className={`relative group rounded-lg overflow-hidden border-2 bg-stone-50 aspect-[3/4] ${
                idx === 0 ? 'border-amber-500 shadow-md' : 'border-stone-200'
              }`}
            >
              <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute top-1 left-1 bg-amber-500 text-stone-900 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Star className="w-3 h-3 fill-stone-900" /> Featured
                </span>
              )}
              <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {idx !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetFeaturedImage(idx)}
                    className="p-1.5 bg-amber-500 text-stone-900 rounded hover:bg-amber-400"
                    title="Make Featured"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="p-1.5 bg-red-600 text-white rounded hover:bg-red-500"
                  title="Remove Image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Product Variants & Inventory */}
      <div className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-lg font-bold font-serif text-stone-900">
              4. Product Variants & Stock ({variants.length})
            </h2>
            <p className="text-xs text-stone-500">Each color/fabric variant maintains independent inventory</p>
          </div>
          <button
            type="button"
            onClick={handleAddVariant}
            className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Variant</span>
          </button>
        </div>

        <div className="space-y-4">
          {variants.map((variant, idx) => (
            <div
              key={idx}
              className="p-4 bg-stone-50 border border-stone-200 rounded-md grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3 items-end"
            >
              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">SKU</label>
                <input
                  type="text"
                  required
                  value={variant.sku}
                  onChange={(e) => updateVariantField(idx, 'sku', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">Color</label>
                <input
                  type="text"
                  required
                  value={variant.color}
                  onChange={(e) => updateVariantField(idx, 'color', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">Fabric</label>
                <input
                  type="text"
                  required
                  value={variant.fabric}
                  onChange={(e) => updateVariantField(idx, 'fabric', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">Stock Qty</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={variant.stockQuantity}
                  onChange={(e) => updateVariantField(idx, 'stockQuantity', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">Low Stock Limit</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={variant.lowStockThreshold}
                  onChange={(e) => updateVariantField(idx, 'lowStockThreshold', Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-600 uppercase mb-1">Status</label>
                <select
                  value={variant.status}
                  onChange={(e) => updateVariantField(idx, 'status', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-xs"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="flex items-center justify-end">
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    title="Delete Variant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Button Bar */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => router.push('/admin/products')}
          className="px-6 py-2.5 border border-stone-300 text-stone-700 hover:bg-stone-100 font-semibold rounded text-sm transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-2.5 bg-stone-900 text-amber-100 hover:bg-stone-800 font-semibold rounded text-sm uppercase tracking-wider transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving Product...' : isEditing ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
