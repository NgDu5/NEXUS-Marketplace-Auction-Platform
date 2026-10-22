import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { Profile } from '../features/identity';
import { setSessionToken } from '../shared/api/sessionToken';
import { createTestQueryClient } from '../test/renderWithQuery';
import { AppProviders } from './providers/AppProviders';
import { AppRoutes } from './routes';

const TOKEN_KEY = 'nexus.identity.token';
function mount() {
  render(<AppProviders queryClient={createTestQueryClient()}><AppRoutes><p>Scaffold homepage</p></AppRoutes></AppProviders>);
}
function show(role: Profile['role'], permissions: string[], path = 'profile', approved = false) {
  window.history.replaceState(null, '', `#/${path}`);
  localStorage.setItem(TOKEN_KEY, 'fake-component-test-token');
  const profile: Profile = {
    id: 'fake-user', email: 'fake@identity-tests.invalid', full_name: 'Fake account', phone: '0900000000',
    status: 'ACTIVE', version: 1, role, seller_approved: approved, permissions,
  };
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response(JSON.stringify(profile), { status: 200 })));
  mount();
}

beforeEach(() => { localStorage.clear(); setSessionToken(null); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); setSessionToken(null); window.history.replaceState(null, '', '#/'); });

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

describe('routing', () => {
  it('opens the integrated admin route and clears the signed-in UI after a revoked-session response', async () => {
    const profile: Profile = {
      id: 'admin-test', email: 'admin@identity-tests.invalid', full_name: 'Admin test', phone: '0900000000',
      role: 'ADMIN', status: 'ACTIVE', version: 1, seller_approved: false, permissions: ['USER.LIST', 'USER.ASSIGN_ROLE'],
    };
    const roleChoices = [{ code: 'ADMIN', name: 'Admin' }, { code: 'BUYER', name: 'Buyer' }, { code: 'SUPPORT', name: 'Support' }];
    window.history.replaceState(null, '', '#/admin/users');
    localStorage.setItem(TOKEN_KEY, 'fake-admin-component-token');
    const fetcher = vi.fn(async (url: string) => {
      if (url.endsWith('/me')) return new Response(JSON.stringify(profile));
      if (url.endsWith('/roles/assignable')) return new Response(JSON.stringify(roleChoices));
      return new Response(JSON.stringify({ detail: 'Phiên đã bị thu hồi.' }), { status: 401 });
    });
    vi.stubGlobal('fetch', fetcher);
    render(<AppProviders queryClient={createTestQueryClient()}><AppRoutes><p>Homepage</p></AppRoutes></AppProviders>);
    expect(await screen.findByRole('link', { name: /^Đăng nhập$/ })).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Quản lý người dùng' })).not.toBeInTheDocument();
  });

  it('shows the public home, with sign-in and register links, at the root', () => {
    window.history.replaceState(null, '', '#/');
    mount();
    expect(screen.getByText('Scaffold homepage')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Đăng ký' })).toHaveAttribute('href', '#/register');
  });

  it('asks an anonymous visitor to sign in instead of opening an account route', () => {
    window.history.replaceState(null, '', '#/admin/users');
    mount();
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng đăng nhập để tiếp tục.');
    expect(screen.queryByText('Scaffold homepage')).not.toBeInTheDocument();
  });
});
