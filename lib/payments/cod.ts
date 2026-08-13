import { PaymentProvider, PaymentConfigStatus, CreatePaymentInput, PaymentResult, InternalPaymentStatus } from './types';

export class CodPaymentProvider implements PaymentProvider {
  providerType = 'COD' as const;
  displayName = 'Cash on Delivery (Nationwide Pakistan)';

  validateConfiguration(): PaymentConfigStatus {
    return {
      provider: 'COD',
      displayName: this.displayName,
      isConfigured: true,
      isEnabled: true,
      missingKeys: [],
    };
  }

  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    return {
      success: true,
      configured: true,
      paymentStatus: 'PENDING',
      transactionId: `COD-${input.orderNumber}`,
      instructions: 'Pay cash to courier agent upon order delivery.',
    };
  }

  async verifyPayment(transactionId: string): Promise<PaymentResult> {
    return { success: true, configured: true, paymentStatus: 'PAID' };
  }

  async refundPayment(transactionId: string, amount: number) {
    return { success: true, refundId: `REF-${Date.now()}` };
  }

  normalizeStatus(rawStatus: string): InternalPaymentStatus {
    const s = rawStatus.toUpperCase();
    if (s.includes('PAID') || s.includes('COLLECTED')) return 'PAID';
    if (s.includes('FAIL')) return 'FAILED';
    if (s.includes('REFUND')) return 'REFUNDED';
    return 'PENDING';
  }
}
