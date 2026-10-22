import { describe, expect, it } from 'vitest';
import { can, landing, registrationBody, routeCapability } from './model';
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

describe('registration request boundaries', () => {
  it('never forwards arbitrary role/status fields submitted in a buyer form', () => {
    const form = new FormData(); form.set('email', 'buyer@example.invalid'); form.set('role', 'ADMIN'); form.set('status', 'ACTIVE');
    const body = registrationBody(form, false, 'INDIVIDUAL');
    expect(body.accountType).toBe('BUYER'); expect(body).not.toHaveProperty('role'); expect(body).not.toHaveProperty('application'); expect(body).not.toHaveProperty('status');
  });
  it('submits the seller application in the same request', () => {
    const form = new FormData(); form.set('shopName', 'Demo shop');
    expect(registrationBody(form, true, 'BUSINESS')).toMatchObject({ accountType: 'SELLER', application: { shopName: 'Demo shop', applicantType: 'BUSINESS' } });
  });
});
