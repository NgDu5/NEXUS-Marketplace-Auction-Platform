import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { IdentityGate } from './IdentityGate';
import type { Profile } from './types';

const TOKEN_KEY = 'nexus.identity.token';
function show(role: Profile['role'], permissions: string[], path = 'profile', approved = false) {
  window.history.replaceState(null, '', `#/${path}`);
  localStorage.setItem(TOKEN_KEY, 'fake-component-test-token');
  const profile: Profile = {
    id: 'fake-user', email: 'fake@identity-tests.invalid', full_name: 'Fake account', phone: '0900000000',
    status: 'ACTIVE', version: 1, role, seller_approved: approved, permissions,
  };
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response(JSON.stringify(profile), { status: 200 })));
  render(<IdentityGate><p>Scaffold homepage</p></IdentityGate>);
}

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); window.history.replaceState(null, '', '#/'); });

describe('fixed-role account UI', () => {
  it('shows buyer capabilities and no seller entry or role selector', async () => {
    show('BUYER', ['CART.MANAGE', 'WALLET.VIEW']);
    await screen.findByText('fake@identity-tests.invalid');
    expect(screen.getByRole('link', { name: 'Giỏ hàng' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ví' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Hồ sơ bán hàng' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('shows admin administration and review links without buying controls', async () => {
    show('ADMIN', ['USER.LIST', 'SELLER_APPLICATION.REVIEW']);
    await screen.findByText('fake@identity-tests.invalid');
    expect(screen.getByRole('link', { name: 'Người dùng' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Duyệt Seller' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Giỏ hàng' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it.each(['seller/products', 'wallet', 'cart'])('denies a pending seller direct access to %s', async path => {
    show('SELLER', ['SELLER_APPLICATION.SUBMIT'], path);
    expect(await screen.findByRole('heading', { name: 'Không có quyền truy cập' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Giỏ hàng' })).not.toBeInTheDocument();
  });
});
