import { AdminSessionPayload } from './auth';

export type StaffRole =
  | 'SUPER_ADMIN'
  | 'STORE_MANAGER'
  | 'ORDER_MANAGER'
  | 'PRODUCT_MANAGER'
  | 'INVENTORY_MANAGER'
  | 'CUSTOMER_SUPPORT'
  | 'MARKETING_MANAGER';

export const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  SUPER_ADMIN: ['*'],
  STORE_MANAGER: [
    'orders:read', 'orders:write',
    'products:read', 'products:write',
    'inventory:read', 'inventory:write',
    'categories:read', 'categories:write',
    'customers:read', 'customers:write',
    'reviews:read', 'reviews:write',
    'discounts:read', 'discounts:write',
    'returns:read', 'returns:write',
    'abandoned:read', 'abandoned:write',
    'couriers:read', 'couriers:write',
    'reports:read',
  ],
  ORDER_MANAGER: [
    'orders:read', 'orders:write',
    'couriers:read', 'couriers:write',
    'returns:read', 'returns:write',
    'abandoned:read',
  ],
  PRODUCT_MANAGER: [
    'products:read', 'products:write',
    'categories:read', 'categories:write',
    'reviews:read', 'reviews:write',
  ],
  INVENTORY_MANAGER: [
    'inventory:read', 'inventory:write',
    'products:read',
  ],
  CUSTOMER_SUPPORT: [
    'customers:read',
    'orders:read',
    'returns:read', 'returns:write',
    'reviews:read',
  ],
  MARKETING_MANAGER: [
    'discounts:read', 'discounts:write',
    'abandoned:read', 'abandoned:write',
    'reviews:read', 'reviews:write',
  ],
};

export function hasPermission(role: string, permission: string): boolean {
  const staffRole = (role || 'SUPER_ADMIN') as StaffRole;
  const permissions = ROLE_PERMISSIONS[staffRole] || ROLE_PERMISSIONS.SUPER_ADMIN;

  if (permissions.includes('*')) return true;
  return permissions.includes(permission);
}
