const LEGACY_NAMES: Record<string, string> = {
  'Hàng đấu giá demo': 'Hàng đấu giá',
  'Hàng cuối demo': 'Hàng cuối',
  'Bàn phím demo': 'Bàn phím',
  'Chuột demo': 'Chuột',
  'Chứng từ demo': 'Chứng từ',
  'Demo Admin': 'Admin',
  'Demo Support': 'Support',
  'Demo Seller A': 'Seller A',
  'Demo Seller B': 'Seller B',
  'Demo Buyer A': 'Buyer A',
  'Demo Buyer B': 'Buyer B',
  'Demo Pickup A': 'Pickup A',
  'Demo Pickup B': 'Pickup B',
  'Thiết bị demo': 'Thiết bị',
};


export function plainLegacyNames<T>(value: T): T {
  if (typeof value === 'string') return (LEGACY_NAMES[value] ?? value) as T;
  if (Array.isArray(value)) return value.map(plainLegacyNames) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, plainLegacyNames(v)])) as T;
  }
  return value;
}
