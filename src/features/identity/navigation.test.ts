import { describe, expect, it } from 'vitest';
import { can, landing, routeCapability } from './navigation';
import type { Profile } from './types';
const profile = (role: Profile['role'], approved = false) => ({ role, seller_approved: approved, permissions: [] }) as unknown as Profile;
describe('single-role account navigation', () => {
  it('routes unapproved sellers to their application, and approved sellers to selling tools', () => {
    expect(landing(profile('SELLER'))).toBe('seller-application');
    expect(landing(profile('SELLER', true))).toBe('seller/products');
  });
  it('has fixed admin/support/buyer landing pages', () => {
    expect(landing(profile('ADMIN'))).toBe('admin/users');
    expect(landing(profile('SUPPORT'))).toBe('operations/seller-applications');
    expect(landing(profile('BUYER'))).toBe('profile');
  });
  it('requires capabilities instead of treating every authenticated account as a buyer', () => {
    expect(can(profile('SELLER', true), 'CART.MANAGE')).toBe(false);
    expect(routeCapability('wallet')).toBe('WALLET.VIEW');
    expect(routeCapability('seller/products')).toBe('PRODUCT.CREATE');
  });
});
