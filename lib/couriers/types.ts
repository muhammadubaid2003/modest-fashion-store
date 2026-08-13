export type CourierProviderType = 'MANUAL' | 'TCS' | 'LEOPARDS' | 'TRAX';

export type InternalShipmentStatus =
  | 'PENDING'
  | 'BOOKED'
  | 'PICKUP_PENDING'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED_DELIVERY'
  | 'RETURN_TO_ORIGIN'
  | 'CANCELLED'
  | 'UNKNOWN';

export interface CourierConfigStatus {
  provider: CourierProviderType;
  displayName: string;
  isConfigured: boolean;
  isEnabled: boolean;
  missingKeys: string[];
}

export interface CreateShipmentInput {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: any;
  items: any[];
  codAmount: number;
  courierService?: string;
}

export interface ShipmentResult {
  success: boolean;
  configured: boolean;
  trackingNumber?: string;
  trackingUrl?: string;
  bookingReference?: string;
  shippingLabelUrl?: string;
  rawResponse?: any;
  error?: string;
}

export interface CourierProvider {
  providerType: CourierProviderType;
  displayName: string;
  validateConfiguration(): CourierConfigStatus;
  createShipment(input: CreateShipmentInput): Promise<ShipmentResult>;
  cancelShipment(bookingReference: string): Promise<ShipmentResult>;
  getTracking(trackingNumber: string): Promise<{ success: boolean; status: InternalShipmentStatus; rawStatus?: string; error?: string }>;
  printLabel(bookingReference: string): Promise<{ success: boolean; labelUrl?: string; error?: string }>;
  normalizeStatus(rawStatus: string): InternalShipmentStatus;
}
