import { beforeEach, describe, expect, it } from 'vitest';
import { homeFor, workspaceOfRole } from './identity/workspaces';
import { NAV } from '../app/layouts/nav';
import { orderCandidates } from './auctions/hooks/useAuctionEditor';
import { toProductBody } from './catalog/model';
import { filterUsers, userCounts } from './identity/model';
import type { UserRow } from './identity/types';
import { digitsOf, releaseTopupKey, rememberTopup, topupKey } from './wallet/model';

const user = (o: Partial<UserRow>) => ({ id: 'u', email: 'a@x.invalid', full_name: 'A', status: 'ACTIVE', role: 'BUYER', seller_approved: false, ...o }) as UserRow;

describe('one account = one role', () => {
  it('maps each role to exactly one workspace and landing page', () => {
    expect(workspaceOfRole('BUYER')).toBe('buyer');
    expect(workspaceOfRole('SELLER')).toBe('seller');
    expect(workspaceOfRole('SUPPORT')).toBe('operations');
    expect(workspaceOfRole('ADMIN')).toBe('admin');
    expect(homeFor('BUYER', null)).toBe('dashboard');
    expect(homeFor('SELLER', false)).toBe('seller-application');
    expect(homeFor('SELLER', true)).toBe('seller/dashboard');
    expect(homeFor('SUPPORT', null)).toBe('operations/dashboard');
    expect(homeFor('ADMIN', null)).toBe('admin/dashboard');
  });
  it('gives every workspace one fixed menu: no buyer entry for staff or sellers, wallet only for buyers', () => {
    const items = (w: keyof typeof NAV) => NAV[w].groups.flatMap((g) => g.items.map((i) => i.to));
    expect(items('buyer')).toContain('wallet');
    for (const w of ['seller', 'operations', 'admin'] as const) { expect(items(w)).not.toContain('wallet'); expect(items(w)).not.toContain('cart'); }
    expect(items('admin')).toContain('operations/seller-applications');
    expect(items('seller')).toContain('seller-application');
    expect(items('buyer')).not.toContain('seller-application');
  });
  it('counts and filters the admin list by the single role', () => {
    const list = [user({ id: '1', role: 'BUYER' }), user({ id: '2', role: 'SELLER' }), user({ id: '3', role: 'SUPPORT' }), user({ id: '4', role: 'ADMIN', status: 'DISABLED' })];
    expect(userCounts(list)).toMatchObject({ all: 4, BUYER: 1, SELLER: 1, SUPPORT: 1, ADMIN: 1, DISABLED: 1 });
    expect(filterUsers(list, '', 'SUPPORT').map((u) => u.id)).toEqual(['3']);
  });
});

describe('product body and picker', () => {
  it('never sends a SKU and sends the opening stock only when creating', () => {
    const form = { categoryId: 'c', title: 'T', description: 'D', condition: 'NEW', price: '1.250.000', status: 'ACTIVE', initialQuantity: '3' };
    const create = toProductBody(form, '/img.webp');
    expect('sku' in create).toBe(false);
    expect(create).toMatchObject({ price: '1250000', initialQuantity: 3 });
    const edit = toProductBody(form, '/img.webp', { version: 4 } as never);
    expect('initialQuantity' in edit).toBe(false);
    expect(edit.version).toBe(4);
  });
  it('lists the eligible candidates first', () => {
    const c = (id: string, eligible: boolean) => ({ product_id: id, eligible }) as never;
    expect(orderCandidates([c('a', false), c('b', true), c('c', false)] as never[]).map((x: { product_id: string }) => x.product_id)).toEqual(['b', 'a', 'c']);
  });
});

describe('wallet top-up intent key', () => {
  beforeEach(() => sessionStorage.clear());
  it('keeps one key per amount across reloads and starts a new one once the top-up is final', () => {
    const k = topupKey('200000');
    expect(topupKey('200000')).toBe(k);
    expect(topupKey('500000')).not.toBe(k);
    const k2 = topupKey('200000');
    rememberTopup('200000', 'topup-1');
    releaseTopupKey(['other']);
    expect(topupKey('200000')).toBe(k2);
    releaseTopupKey(['topup-1']);
    expect(topupKey('200000')).not.toBe(k2);
  });
  it('reads only digits, no leading zeros', () => {
    expect(digitsOf('0 200.000 ₫')).toBe('200000');
    expect(digitsOf('abc')).toBe('');
  });
});
