export type PaymentProviderType = 'COD' | 'BANK_TRANSFER' | 'CARD';

export type InternalPaymentStatus = 'PENDING' | 'AUTHORIZED' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';

export interface PaymentConfigStatus {
  provider: PaymentProviderType;
  displayName: string;
  isConfigured: boolean;
  isEnabled: boolean;
  missingKeys: string[];
}

export interface CreatePaymentInput {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface PaymentResult {
  success: boolean;
  configured: boolean;
  paymentStatus: InternalPaymentStatus;
  transactionId?: string;
  redirectUrl?: string;
  instructions?: string;
  error?: string;
}

export interface PaymentProvider {
  providerType: PaymentProviderType;
  displayName: string;
  validateConfiguration(): PaymentConfigStatus;
  createPayment(input: CreatePaymentInput): Promise<PaymentResult>;
  verifyPayment(transactionId: string): Promise<PaymentResult>;
  refundPayment(transactionId: string, amount: number): Promise<{ success: boolean; refundId?: string; error?: string }>;
  normalizeStatus(rawStatus: string): InternalPaymentStatus;
}
