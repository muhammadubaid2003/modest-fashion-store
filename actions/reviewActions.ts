'use server';

import { prisma } from '@/lib/prisma';
import { getCustomerSession } from '@/lib/customerAuth';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function submitReviewAction(
  productId: string,
  rating: number,
  title: string,
  comment: string,
  customerName: string,
  email?: string
) {
  try {
    const session = await getCustomerSession();
    const customerId = session?.id;
    const customerEmail = session?.email || email;

    if (rating < 1 || rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5 stars' };
    }

    if (!title || !comment || !customerName) {
      return { success: false, error: 'Please fill in all review fields' };
    }

    // Check if customer has verified purchase for this product
    let isVerifiedPurchase = false;
    if (customerEmail) {
      const orderMatch = await prisma.orderItem.findFirst({
        where: {
          productId,
          order: { customerEmail, orderStatus: 'DELIVERED' },
        },
      });
      if (orderMatch) isVerifiedPurchase = true;
    }

    const review = await prisma.review.create({
      data: {
        productId,
        customerId: customerId || null,
        customerName: customerName.trim(),
        rating,
        title: title.trim(),
        comment: comment.trim(),
        isVerifiedPurchase,
        status: 'PENDING', // Requires admin moderation
      },
    });

    // Create admin notification
    await prisma.notification.create({
      data: {
        title: 'NEW PRODUCT REVIEW',
        message: `New ${rating}-star review for product from ${customerName}. Needs moderation.`,
        type: 'SYSTEM',
        referenceId: review.id,
      },
    });

    safeRevalidatePath('/products/[slug]');
    return {
      success: true,
      message: 'Thank you! Your review has been submitted and is pending admin moderation.',
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateReviewStatusAction(reviewId: string, status: 'APPROVED' | 'REJECTED') {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) return { success: false, error: 'Unauthorized' };

    await prisma.review.update({
      where: { id: reviewId },
      data: { status },
    });

    safeRevalidatePath('/admin/reviews');
    safeRevalidatePath('/products/[slug]');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
