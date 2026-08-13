import { PaymentProvider, PaymentConfigStatus, CreatePaymentInput, PaymentResult, InternalPaymentStatus } from './types';

export class BankTransferPaymentProvider implements PaymentProvider {
  providerType = 'BANK_TRANSFER' as const;
  displayName = 'Direct Bank Transfer (Meezan / HBL)';

  validateConfiguration(): PaymentConfigStatus {
    return {
      provider: 'BANK_TRANSFER',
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
      transactionId: `BANK-${input.orderNumber}`,
      instructions: 'Transfer funds to Meezan Bank Account IBAN: PK42MEZN000105700987654. Share receipt screenshot via WhatsApp.',
    };
  }

  async verifyPayment(transactionId: string): Promise<PaymentResult> {
    return { success: true, configured: true, paymentStatus: 'PAID' };
  }

  async refundPayment(transactionId: string, amount: number) {
    return { success: true, refundId: `BANK-REF-${Date.now()}` };
  }

  normalizeStatus(rawStatus: string): InternalPaymentStatus {
    const s = rawStatus.toUpperCase();
    if (s.includes('VERIFIED') || s.includes('PAID')) return 'PAID';
    if (s.includes('FAIL')) return 'FAILED';
    return 'PENDING';
  }
}
