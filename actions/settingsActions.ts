'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';

export async function updateSettingAction(key: string, value: string) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });

    safeRevalidatePath('/admin/settings');
    safeRevalidatePath('/');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function updateMultipleSettingsAction(settings: Record<string, string>) {
  try {
    const adminSession = await getAdminSession();
    const adminId = adminSession?.id || 'admin-system';

    for (const [key, value] of Object.entries(settings)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }

    safeRevalidatePath('/admin/settings');
    safeRevalidatePath('/');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function getSettingsMap() {
  const settings = await prisma.setting.findMany();
  const map: Record<string, string> = {
    store_name: 'Hijab Un Nisa',
    store_short_name: 'HUN',
    store_tagline: 'MODEST • ELEGANT • TIMELESS',
    announcement_text: '✨ FREE NATIONWIDE SHIPPING ON ORDERS OVER RS. 5,000 | CASH ON DELIVERY AVAILABLE | EASY EXCHANGE',
    hero_title: 'Modesty, Made Beautiful.',
    hero_subtitle: 'Timeless hijabs and modest essentials created for effortless everyday elegance.',
    hero_image_url: '/brand/hijab-un-nisa-logo.jpeg',
    logo_url: '/brand/hijab-un-nisa-logo.jpeg',
    whatsapp_number: '923001234567',
    primary_color: '#973C4D',
    secondary_color: '#D29799',
    background_color: '#FBF4F1',
    accent_color: '#C79B45',
  };
  for (const s of settings) {
    map[s.key] = s.value;
  }
  return map;
}
