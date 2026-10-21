import type { Profile } from './types';
export function landing(profile: Profile) {
  if (profile.role === 'ADMIN') return 'admin/users';
  if (profile.role === 'SUPPORT') return 'operations/seller-applications';
  if (profile.role === 'SELLER') return profile.seller_approved ? 'seller/products' : 'seller-application';
  return 'profile';
}
export const can = (profile: Profile, permission: string) => profile.permissions.includes(permission);
export function routeCapability(path: string) {
  if (path.startsWith('seller/products')) return 'PRODUCT.CREATE';
  if (path.startsWith('seller/inventory')) return 'INVENTORY.ADJUST';
  if (path === 'cart') return 'CART.MANAGE';
  if (path === 'wallet') return 'WALLET.VIEW';
  if (path.startsWith('operations/seller-applications')) return 'SELLER_APPLICATION.REVIEW';
  if (path === 'admin/users') return 'USER.LIST';
  return null;
}
