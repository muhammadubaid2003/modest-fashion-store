import { z } from 'zod';

export const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().min(1, 'SKU is required'),
  color: z.string().min(1, 'Color is required'),
  fabric: z.string().min(1, 'Fabric is required'),
  size: z.string().default('Standard'),
  style: z.string().optional(),
  priceOverride: z.number().nullable().optional(),
  stockQuantity: z.number().min(0, 'Stock quantity cannot be negative'),
  lowStockThreshold: z.number().min(0).default(5),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
});

export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Product name is required'),
  slug: z.string().min(2, 'Slug is required'),
  sku: z.string().min(1, 'Product base SKU is required'),
  shortDescription: z.string().min(5, 'Short description is required'),
  description: z.string().min(10, 'Full description is required'),
  regularPrice: z.number().gt(0, 'Price must be greater than 0'),
  salePrice: z.number().nullable().optional(),
  costPrice: z.number().nullable().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('ACTIVE'),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  newArrival: z.boolean().default(false),
  images: z.array(z.string().url('Must be a valid image URL')).min(1, 'At least one image is required'),
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
});

export type ProductInput = z.infer<typeof productSchema>;
