'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function subscribeBackInStockAction(variantId: string, email: string, phone?: string) {
  try {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address' };
    }

    const existing = await prisma.backInStockSubscription.findFirst({
      where: { variantId, email, isNotified: false },
    });

    if (existing) {
      return { success: true, message: 'You are already subscribed to restock notifications for this item.' };
    }

    await prisma.backInStockSubscription.create({
      data: {
        variantId,
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
      },
    });

    return {
      success: true,
      message: 'Subscribed successfully! We will notify you as soon as this item is restocked.',
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
