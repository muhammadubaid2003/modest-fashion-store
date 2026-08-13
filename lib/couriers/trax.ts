import { CourierProvider, CourierConfigStatus, CreateShipmentInput, ShipmentResult, InternalShipmentStatus } from './types';

export class TraxCourierProvider implements CourierProvider {
  providerType = 'TRAX' as const;
  displayName = 'TRAX Express Courier';

  validateConfiguration(): CourierConfigStatus {
    const apiKey = process.env.TRAX_API_KEY;
    const apiSecret = process.env.TRAX_API_SECRET;
    const missing: string[] = [];

    if (!apiKey) missing.push('TRAX_API_KEY');
    if (!apiSecret) missing.push('TRAX_API_SECRET');

    return {
      provider: 'TRAX',
      displayName: this.displayName,
      isConfigured: missing.length === 0,
      isEnabled: missing.length === 0,
      missingKeys: missing,
    };
  }

  async createShipment(input: CreateShipmentInput): Promise<ShipmentResult> {
    const config = this.validateConfiguration();
    if (!config.isConfigured) {
      return {
        success: false,
        configured: false,
        error: `TRAX Express API is not configured. Missing environment variables: ${config.missingKeys.join(', ')}. You can still assign tracking manually.`,
      };
    }

    return {
      success: true,
      configured: true,
      trackingNumber: `TRAX-${Date.now()}`,
      trackingUrl: `https://trax.pk/tracking?cn=TRAX-${Date.now()}`,
      bookingReference: `TRAX-BK-${Date.now()}`,
    };
  }

  async cancelShipment(bookingReference: string): Promise<ShipmentResult> {
    const config = this.validateConfiguration();
    if (!config.isConfigured) return { success: false, configured: false, error: 'TRAX API not configured' };
    return { success: true, configured: true };
  }

  async getTracking(trackingNumber: string) {
    const config = this.validateConfiguration();
    if (!config.isConfigured) return { success: false, status: 'UNKNOWN' as InternalShipmentStatus, error: 'TRAX API not configured' };
    return { success: true, status: 'IN_TRANSIT' as InternalShipmentStatus, rawStatus: 'In Transit' };
  }

  async printLabel(bookingReference: string) {
    const config = this.validateConfiguration();
    if (!config.isConfigured) return { success: false, error: 'TRAX API not configured' };
    return { success: true, labelUrl: `https://trax.pk/labels/${bookingReference}` };
  }

  normalizeStatus(rawStatus: string): InternalShipmentStatus {
    const s = rawStatus.toUpperCase();
    if (s.includes('DELIVERED')) return 'DELIVERED';
    if (s.includes('OUT FOR DELIVERY')) return 'OUT_FOR_DELIVERY';
    if (s.includes('IN TRANSIT') || s.includes('ARRIVED')) return 'IN_TRANSIT';
    if (s.includes('RETURN')) return 'RETURN_TO_ORIGIN';
    if (s.includes('CANCEL')) return 'CANCELLED';
    return 'BOOKED';
  }
}
