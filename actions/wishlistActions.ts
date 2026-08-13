'use server';

import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/customerAuth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function toggleWishlistAction(productId: string, guestId?: string) {
  try {
    const session = await getCustomerSession();
    const customerId = session?.id;

    if (!customerId && !guestId) {
      return { success: false, error: 'User identifier required' };
    }

    if (customerId) {
      const existing = await prisma.wishlist.findUnique({
        where: { customerId_productId: { customerId, productId } },
      });

      if (existing) {
        await prisma.wishlist.delete({ where: { id: existing.id } });
        safeRevalidatePath('/wishlist');
        safeRevalidatePath('/products/[slug]');
        return { success: true, inWishlist: false };
      } else {
        await prisma.wishlist.create({
          data: { customerId, productId },
        });
        safeRevalidatePath('/wishlist');
        safeRevalidatePath('/products/[slug]');
        return { success: true, inWishlist: true };
      }
    } else {
      const existing = await prisma.wishlist.findFirst({
        where: { guestId, productId },
      });

      if (existing) {
        await prisma.wishlist.delete({ where: { id: existing.id } });
        return { success: true, inWishlist: false };
      } else {
        await prisma.wishlist.create({
          data: { guestId, productId },
        });
        return { success: true, inWishlist: true };
      }
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function getCustomerWishlistAction(guestId?: string) {
  const session = await getCustomerSession();
  const customerId = session?.id;

  const where: any = {};
  if (customerId) {
    where.customerId = customerId;
  } else if (guestId) {
    where.guestId = guestId;
  } else {
    return [];
  }

  const items = await prisma.wishlist.findMany({
    where,
    include: {
      product: {
        include: { category: true, images: true, variants: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return items.map((i) => i.product);
}
