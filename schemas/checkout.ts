import { z } from 'zod';
import { PAKISTAN_PROVINCES } from '@/types';

export const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full Name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid Pakistani phone number (e.g. 03001234567)'),
  email: z.string().email('Please enter a valid email address'),
  address: z.string().min(5, 'Address is required'),
  area: z.string().min(2, 'Area/Sector/Town is required'),
  city: z.string().min(2, 'City is required'),
  province: z.enum(PAKISTAN_PROVINCES, {
    message: 'Please select a valid province',
  }),
  postalCode: z.string().optional(),
  orderNotes: z.string().optional(),
  paymentMethod: z.enum(['COD', 'CARD', 'BANK_TRANSFER']).default('COD'),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
