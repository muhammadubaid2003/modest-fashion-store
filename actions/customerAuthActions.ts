'use server';

import { prisma } from '@/lib/prisma';
import {
  hashCustomerPassword,
  verifyCustomerPassword,
  setCustomerSessionCookie,
  removeCustomerSessionCookie,
} from '@/lib/customerAuth';
import { redirect } from 'next/navigation';

export async function customerRegisterAction(formData: FormData) {
  const name = (formData.get('name') as string)?.trim();
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const phone = (formData.get('phone') as string)?.trim();
  const password = formData.get('password') as string;

  if (!name || !email || !phone || !password) {
    return { success: false, error: 'All fields are required.' };
  }

  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing && existing.password) {
    return { success: false, error: 'An account with this email already exists. Please login.' };
  }

  const hashedPassword = await hashCustomerPassword(password);

  let customer;
  if (existing) {
    customer = await prisma.customer.update({
      where: { email },
      data: { name, phone, password: hashedPassword },
    });
  } else {
    customer = await prisma.customer.create({
      data: { name, email, phone, password: hashedPassword },
    });
  }

  await setCustomerSessionCookie({
    id: customer.id,
    email: customer.email,
    name: customer.name,
    phone: customer.phone,
  });

  return { success: true };
}

export async function customerLoginAction(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (!customer || !customer.password) {
    return { success: false, error: 'Invalid email or password.' };
  }

  const isMatch = await verifyCustomerPassword(password, customer.password);
  if (!isMatch) {
    return { success: false, error: 'Invalid email or password.' };
  }

  await setCustomerSessionCookie({
    id: customer.id,
    email: customer.email,
    name: customer.name,
    phone: customer.phone,
  });

  return { success: true };
}

export async function customerLogoutAction() {
  await removeCustomerSessionCookie();
  redirect('/account/login');
}
