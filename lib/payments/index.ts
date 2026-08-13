import { PaymentProvider, PaymentProviderType, PaymentConfigStatus } from './types';
import { CodPaymentProvider } from './cod';
import { BankTransferPaymentProvider } from './bankTransfer';
import { CardPaymentProvider } from './card';

const providersMap: Record<PaymentProviderType, PaymentProvider> = {
  COD: new CodPaymentProvider(),
  BANK_TRANSFER: new BankTransferPaymentProvider(),
  CARD: new CardPaymentProvider(),
};

export function getPaymentProvider(type: PaymentProviderType): PaymentProvider {
  const provider = providersMap[type];
  if (!provider) return providersMap.COD;
  return provider;
}

export function getAllPaymentConfigurations(): PaymentConfigStatus[] {
  return Object.values(providersMap).map((p) => p.validateConfiguration());
}
