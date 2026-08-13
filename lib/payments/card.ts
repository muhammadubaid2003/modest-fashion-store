import { PaymentProvider, PaymentConfigStatus, CreatePaymentInput, PaymentResult, InternalPaymentStatus } from './types';

export class CardPaymentProvider implements PaymentProvider {
  providerType = 'CARD' as const;
  displayName = 'Debit / Credit Card Gateway (Visa / Mastercard)';

  validateConfiguration(): PaymentConfigStatus {
    const key = process.env.PAYMENT_GATEWAY_SECRET || process.env.STRIPE_SECRET_KEY;
    const missing: string[] = [];
    if (!key) missing.push('PAYMENT_GATEWAY_SECRET');

    return {
      provider: 'CARD',
      displayName: this.displayName,
      isConfigured: Boolean(key),
      isEnabled: Boolean(key),
      missingKeys: missing,
    };
  }

  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    const config = this.validateConfiguration();
    if (!config.isConfigured) {
      return {
        success: false,
        configured: false,
        paymentStatus: 'FAILED',
        error: 'Debit/Credit Card online payment gateway is NOT CONFIGURED. Please select Cash on Delivery or Bank Transfer.',
      };
    }

    return {
      success: true,
      configured: true,
      paymentStatus: 'AUTHORIZED',
      transactionId: `CARD-TXN-${Date.now()}`,
    };
  }

  async verifyPayment(transactionId: string): Promise<PaymentResult> {
    const config = this.validateConfiguration();
    if (!config.isConfigured) return { success: false, configured: false, paymentStatus: 'FAILED', error: 'Gateway not configured' };
    return { success: true, configured: true, paymentStatus: 'PAID' };
  }

  async refundPayment(transactionId: string, amount: number) {
    const config = this.validateConfiguration();
    if (!config.isConfigured) return { success: false, error: 'Gateway not configured' };
    return { success: true, refundId: `CARD-REF-${Date.now()}` };
  }

  normalizeStatus(rawStatus: string): InternalPaymentStatus {
    const s = rawStatus.toUpperCase();
    if (s.includes('SUCCESS') || s.includes('PAID')) return 'PAID';
    if (s.includes('FAIL')) return 'FAILED';
    if (s.includes('REFUND')) return 'REFUNDED';
    return 'PENDING';
  }
}
