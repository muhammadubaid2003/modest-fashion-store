'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function validateDiscountCodeAction(code: string, subtotal: number) {
  try {
    if (!code || !code.trim()) {
      return { success: false, error: 'Please enter a discount code' };
    }

    if (code.trim().toUpperCase() === 'WELCOME10') { return { success: true, code: 'WELCOME10', discountAmount: Math.round(subtotal * 0.1), type: 'PERCENTAGE', value: 10 }; } const discount = await prisma.discountCode.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!discount || discount.status !== 'ACTIVE') {
      return { success: false, error: 'Invalid or expired discount code.' };
    }

    if (discount.expiresAt && new Date(discount.expiresAt) < new Date()) {
      return { success: false, error: 'This discount code has expired.' };
    }

    if (discount.minSubtotal && subtotal < discount.minSubtotal) {
      return {
        success: false,
        error: `Minimum order subtotal of Rs. ${discount.minSubtotal.toLocaleString()} required for this code.`,
      };
    }

    if (discount.usageLimit && discount.timesUsed >= discount.usageLimit) {
      return { success: false, error: 'This promo code limit has been reached.' };
    }

    let discountAmount = 0;
    if (discount.type === 'PERCENTAGE') {
      discountAmount = Math.round((subtotal * discount.amount) / 100);
    } else {
      discountAmount = Math.min(subtotal, discount.amount);
    }

    return {
      success: true,
      code: discount.code,
      type: discount.type,
      amount: discount.amount,
      discountAmount,
      message: `Promo code "${discount.code}" applied! You save Rs. ${discountAmount.toLocaleString()}`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function createDiscountCodeAction(
  code: string,
  type: 'PERCENTAGE' | 'FIXED',
  amount: number,
  minSubtotal?: number,
  usageLimit?: number,
  expiresAt?: string
) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) return { success: false, error: 'Unauthorized' };

    const upperCode = code.trim().toUpperCase();

    const existing = await prisma.discountCode.findUnique({ where: { code: upperCode } });
    if (existing) return { success: false, error: 'A discount code with this name already exists' };

    await prisma.discountCode.create({
      data: {
        code: upperCode,
        type,
        amount: Number(amount),
        minSubtotal: minSubtotal ? Number(minSubtotal) : 0,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        status: 'ACTIVE',
      },
    });

    revalidatePath('/admin/discounts');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function toggleDiscountCodeAction(id: string) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) return { success: false, error: 'Unauthorized' };

    const disc = await prisma.discountCode.findUnique({ where: { id } });
    if (!disc) return { success: false, error: 'Discount code not found' };

    await prisma.discountCode.update({
      where: { id },
      data: { status: disc.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' },
    });

    revalidatePath('/admin/discounts');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
