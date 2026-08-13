'use server';

import { prisma } from '@/lib/prisma';
import { verifyPassword, setAdminSessionCookie, removeAdminSessionCookie } from '@/lib/auth';
import { redirect } from 'next/navigation';

export async function adminLoginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (!user) {
    return { success: false, error: 'Invalid admin credentials' };
  }

  const isMatch = await verifyPassword(password, user.password);
  if (!isMatch) {
    return { success: false, error: 'Invalid admin credentials' };
  }

  await setAdminSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return { success: true };
}

export async function adminLogoutAction() {
  await removeAdminSessionCookie();
  redirect('/admin/login');
}
