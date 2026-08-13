import { CourierProvider, CourierConfigStatus, CreateShipmentInput, ShipmentResult, InternalShipmentStatus } from './types';

export class ManualCourierProvider implements CourierProvider {
  providerType = 'MANUAL' as const;
  displayName = 'Manual Shipment / Self Delivery';

  validateConfiguration(): CourierConfigStatus {
    return {
      provider: 'MANUAL',
      displayName: this.displayName,
      isConfigured: true,
      isEnabled: true,
      missingKeys: [],
    };
  }

  async createShipment(input: CreateShipmentInput): Promise<ShipmentResult> {
    const bookingRef = `MAN-${input.orderNumber}-${Date.now().toString().slice(-4)}`;
    return {
      success: true,
      configured: true,
      bookingReference: bookingRef,
      trackingNumber: bookingRef,
      trackingUrl: `/track-order?orderNumber=${input.orderNumber}&phone=${encodeURIComponent(input.customerPhone)}`,
    };
  }

  async cancelShipment(bookingReference: string): Promise<ShipmentResult> {
    return { success: true, configured: true };
  }

  async getTracking(trackingNumber: string) {
    return { success: true, status: 'IN_TRANSIT' as InternalShipmentStatus, rawStatus: 'In Transit via Manual Courier' };
  }

  async printLabel(bookingReference: string) {
    return { success: true };
  }

  normalizeStatus(rawStatus: string): InternalShipmentStatus {
    const s = rawStatus.toUpperCase();
    if (s.includes('DELIVERED')) return 'DELIVERED';
    if (s.includes('OUT')) return 'OUT_FOR_DELIVERY';
    if (s.includes('PICKED') || s.includes('DISPATCHED')) return 'IN_TRANSIT';
    if (s.includes('CANCEL')) return 'CANCELLED';
    return 'BOOKED';
  }
}
