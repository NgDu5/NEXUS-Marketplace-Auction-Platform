import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { SessionContext, type SessionState } from '../features/identity/hooks/useSession';
import { allowed, matchPattern, resolveRoute } from './routes';

const guestSession: SessionState = {
  signed: false,
  pending: false,
  error: null,
  can: () => false,
  workspace: null,
  sellerReady: false,
};

const buyerSession: SessionState = {
  signed: true,
  me: {
    id: 'u1',
    email: 'buyer@nexus.vn',
    full_name: 'Minh Quân',
    phone: '0901234567',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'BUYER',
    seller_approved: null,
    permissions: ['ORDER.LIST'],
  },
  pending: false,
  error: null,
  can: (p: string) => p === 'ORDER.LIST',
  workspace: 'buyer',
  sellerReady: false,
};

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
  document.title = '';
});

const parts = (path: string) => path.split('/').filter(Boolean);

describe('route table', () => {
  it('matches literals, :params and trailing ** (zero or more segments)', () => {
    expect(matchPattern('orders/:id/pay/**', parts('orders/o1/pay'))).toEqual({ id: 'o1' });
    expect(matchPattern('orders/:id/pay/**', parts('orders/o1/pay/x/y'))).toEqual({ id: 'o1' });
    expect(matchPattern('orders', parts('orders/o1'))).toBeNull();
    expect(matchPattern('', [])).toEqual({});
    expect(matchPattern('', parts('x'))).toBeNull();
  });

  it('keeps specific routes ahead of general ones', () => {
    expect(resolveRoute(parts('dashboard'))).toMatchObject({ kind: 'private', title: 'Sổ bộ tổng quan', need: ['ORDER.LIST'] });
    expect(resolveRoute(parts('seller/dashboard'))).toMatchObject({ kind: 'private', title: 'Tổng quan kinh doanh', need: ['PRODUCT.CREATE'] });
    expect(resolveRoute(parts('seller/products/new'))).toMatchObject({ kind: 'private', title: 'Tạo sản phẩm' });
    expect(resolveRoute(parts('seller/products/p1/edit'))).toMatchObject({ kind: 'private', title: 'Sửa sản phẩm' });
    expect(resolveRoute(parts('seller/products'))).toMatchObject({ kind: 'private', title: 'Sản phẩm' });
    expect(resolveRoute(parts('orders/o1/pay'))).toMatchObject({ title: 'Thanh toán' });
    expect(resolveRoute(parts('orders/o1/invoice'))).toMatchObject({ title: 'Chứng từ giao dịch'});
    expect(resolveRoute(parts('orders/o1'))).toMatchObject({ title: 'Chi tiết đơn', need: ['ORDER.VIEW'] });
    expect(resolveRoute(parts('wallet'))).toMatchObject({ title: 'Ví của tôi', need: ['WALLET.VIEW'] });
    expect(resolveRoute(parts('seller-application'))).toMatchObject({ need: ['SELLER_APPLICATION.SUBMIT'] });
    expect(resolveRoute(parts('operations/dashboard'))).toMatchObject({ title: 'Tổng quan điều phối', need: ['EVENT_LOG.VIEW'] });
    expect(resolveRoute(parts('operations/orders'))).toMatchObject({ title: 'Tất cả đơn', need: ['ORDER.VIEW_ALL'] });
    expect(resolveRoute(parts('operations'))).toMatchObject({ title: 'Hàng đợi đối soát' });
    expect(resolveRoute(parts('admin/dashboard'))).toMatchObject({ title: 'Tổng quan quản trị', need: ['USER.LIST'] });
  });

  it('classifies public, bare, preview and unknown routes', () => {
    expect(resolveRoute([])).toMatchObject({ kind: 'public', section: 'home' });
    expect(resolveRoute(parts('catalog'))).toMatchObject({ kind: 'public', section: 'catalog' });
    expect(resolveRoute(parts('products/p1'))).toMatchObject({ kind: 'public', section: 'catalog' });
    expect(resolveRoute(parts('products'))).toBeNull();
    expect(resolveRoute(parts('auctions'))).toMatchObject({ kind: 'public', section: 'auctions' });
    expect(resolveRoute(parts('auctions/a1'))).toMatchObject({ kind: 'public', section: 'auctions' });
    expect(resolveRoute(parts('login'))).toMatchObject({ kind: 'bare' });
    expect(resolveRoute(parts('design-preview'))).toEqual({ kind: 'preview' });
    expect(resolveRoute(parts('design-preview/some_screen'))).toEqual({ kind: 'preview', id: 'some_screen' });
    expect(resolveRoute(parts('nope'))).toBeNull();
    expect(resolveRoute(parts('seller/unknown'))).toBeNull();
    expect(resolveRoute(parts('operations/unknown'))).toBeNull();
  });

  it('guards private routes by any-of permissions', () => {
    const route = resolveRoute(parts('admin/users'));
    if (route?.kind !== 'private') throw new Error('expected a private route');
    expect(allowed(route, (p) => p === 'USER.LIST')).toBe(true);
    expect(allowed(route, () => false)).toBe(false);
    const open = resolveRoute(parts('profile'));
    if (open?.kind !== 'private') throw new Error('expected a private route');
    expect(allowed(open, () => false)).toBe(true);
  });

  it('synchronizes document.title to NEXUS Living Vault across home, public, auth, and private routes', async () => {
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } })));
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    window.location.hash = '#/';
    const { rerender, unmount } = render(
      <QueryClientProvider client={qc}>
        <SessionContext.Provider value={guestSession}>
          <App />
        </SessionContext.Provider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(document.title).toBe('NEXUS Living Vault'));
    expect(document.title).not.toContain('Midnight');

    window.location.hash = '#/login';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(document.title).toBe('Đăng nhập — NEXUS Living Vault'));

    window.location.hash = '#/dashboard';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    rerender(
      <QueryClientProvider client={qc}>
        <SessionContext.Provider value={buyerSession}>
          <App />
        </SessionContext.Provider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(document.title).toBe('Sổ bộ tổng quan — NEXUS Living Vault'));
    unmount();
  });
});
