'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { productSchema, ProductInput } from '@/schemas/product';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function createProductAction(input: ProductInput) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    const validated = productSchema.parse(input);

    const product = await prisma.$transaction(async (tx) => {
      const newProd = await tx.product.create({
        data: {
          name: validated.name,
          slug: validated.slug,
          sku: validated.sku,
          shortDescription: validated.shortDescription,
          description: validated.description,
          regularPrice: validated.regularPrice,
          salePrice: validated.salePrice || null,
          costPrice: validated.costPrice || null,
          categoryId: validated.categoryId,
          status: validated.status,
          featured: validated.featured,
          bestSeller: validated.bestSeller,
          newArrival: validated.newArrival,
          images: {
            create: validated.images.map((url, idx) => ({
              url,
              altText: `${validated.name} image ${idx + 1}`,
              displayOrder: idx,
              isFeatured: idx === 0,
            })),
          },
          variants: {
            create: validated.variants.map((v) => ({
              sku: v.sku,
              color: v.color,
              fabric: v.fabric,
              size: v.size || 'Standard',
              style: v.style || null,
              priceOverride: v.priceOverride || null,
              stockQuantity: v.stockQuantity,
              lowStockThreshold: v.lowStockThreshold,
              status: v.status,
            })),
          },
        },
        include: { variants: true },
      });

      // Record initial inventory movement for each variant
      for (const variant of newProd.variants) {
        if (variant.stockQuantity > 0) {
          await tx.inventoryMovement.create({
            data: {
              variantId: variant.id,
              previousQuantity: 0,
              change: variant.stockQuantity,
              newQuantity: variant.stockQuantity,
              reason: 'RESTOCK',
              note: 'Initial product creation stock',
            },
          });
        }
      }

      return newProd;
    });

    safeRevalidatePath('/admin/products');
    safeRevalidatePath('/admin/inventory');
    safeRevalidatePath('/');
    return { success: true, productId: product.id };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateProductAction(id: string, input: Partial<ProductInput>) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true },
    });

    if (!existing) return { success: false, error: 'Product not found' };

    await prisma.$transaction(async (tx) => {
      // Update core product details if provided
      await tx.product.update({
        where: { id },
        data: {
          name: input.name ?? existing.name,
          slug: input.slug ?? existing.slug,
          sku: input.sku ?? existing.sku,
          shortDescription: input.shortDescription ?? existing.shortDescription,
          description: input.description ?? existing.description,
          regularPrice: input.regularPrice ?? existing.regularPrice,
          salePrice: input.salePrice !== undefined ? input.salePrice : existing.salePrice,
          costPrice: input.costPrice !== undefined ? input.costPrice : existing.costPrice,
          categoryId: input.categoryId ?? existing.categoryId,
          status: input.status ?? existing.status,
          featured: input.featured ?? existing.featured,
          bestSeller: input.bestSeller ?? existing.bestSeller,
          newArrival: input.newArrival ?? existing.newArrival,
        },
      });

      // Replace images if provided
      if (input.images && input.images.length > 0) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: input.images.map((imgUrl: any, idx: number) => ({
            productId: id,
            url: typeof imgUrl === 'string' ? imgUrl : imgUrl.url,
            altText: `${existing.name} image ${idx + 1}`,
            displayOrder: idx,
            isFeatured: idx === 0,
          })),
        });
      }

      // Update variants if provided
      if (input.variants) {
        for (const v of input.variants) {
          if (v.id) {
            const currentVariant = await tx.productVariant.findUnique({ where: { id: v.id } });
            if (currentVariant && currentVariant.stockQuantity !== v.stockQuantity) {
              const change = v.stockQuantity - currentVariant.stockQuantity;
              await tx.inventoryMovement.create({
                data: {
                  variantId: v.id,
                  previousQuantity: currentVariant.stockQuantity,
                  change,
                  newQuantity: v.stockQuantity,
                  reason: 'ADJUSTMENT',
                  note: 'Stock manual edit from admin product form',
                },
              });
            }

            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sku: v.sku,
                color: v.color,
                fabric: v.fabric,
                size: v.size || 'Standard',
                style: v.style || null,
                priceOverride: v.priceOverride || null,
                stockQuantity: v.stockQuantity,
                lowStockThreshold: v.lowStockThreshold,
                status: v.status,
              },
            });
          }
        }
      }
    });

    safeRevalidatePath('/admin/products');
    safeRevalidatePath(`/admin/products/${id}/edit`);
    safeRevalidatePath('/admin/inventory');
    safeRevalidatePath('/');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function archiveProductAction(id: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    await prisma.product.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });

    safeRevalidatePath('/admin/products');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function deleteProductAction(id: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    // Safety check: check if product has existing orders
    const orderItems = await prisma.orderItem.findFirst({ where: { productId: id } });
    if (orderItems) {
      // Archive instead of hard delete to preserve historical financial & customer order records
      await prisma.product.update({ where: { id }, data: { status: 'ARCHIVED' } });
      return {
        success: true,
        archived: true,
        message: 'Product has existing order records; archived instead of permanently deleted to preserve history.',
      };
    }

    await prisma.product.delete({ where: { id } });
    safeRevalidatePath('/admin/products');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
