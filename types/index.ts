export interface CartItem {
  productId: string;
  variantId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  color: string;
  fabric: string;
  size: string;
  sku: string;
  price: number;
  quantity: number;
  maxStock: number;
}

export type OrderStatus =
  | 'PENDING'
  | 'AWAITING_CONFIRMATION'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  city: string;
  province: string;
  postalCode?: string;
  orderNotes?: string;
  paymentMethod: 'COD' | 'CARD' | 'BANK_TRANSFER';
}

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Azad Jammu & Kashmir',
  'Gilgit-Baltistan',
] as const;
