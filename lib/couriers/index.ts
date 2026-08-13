import { CourierProvider, CourierProviderType, CourierConfigStatus } from './types';
import { ManualCourierProvider } from './manual';
import { TcsCourierProvider } from './tcs';
import { LeopardsCourierProvider } from './leopards';
import { TraxCourierProvider } from './trax';

const providersMap: Record<CourierProviderType, CourierProvider> = {
  MANUAL: new ManualCourierProvider(),
  TCS: new TcsCourierProvider(),
  LEOPARDS: new LeopardsCourierProvider(),
  TRAX: new TraxCourierProvider(),
};

export function getCourierProvider(type: CourierProviderType): CourierProvider {
  const provider = providersMap[type];
  if (!provider) return providersMap.MANUAL;
  return provider;
}

export function getAllCourierConfigurations(): CourierConfigStatus[] {
  return Object.values(providersMap).map((p) => p.validateConfiguration());
}
