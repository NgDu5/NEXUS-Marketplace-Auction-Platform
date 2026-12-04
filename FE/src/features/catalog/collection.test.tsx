import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ShopPage } from './pages/ShopPage';
import { SessionContext } from '../identity/hooks/useSession';
import { FollowedShopsPage } from './pages/FollowedShopsPage';
import { flyToCart } from '../../shared/lib/flyToCart';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const shop = { id: 's1', name: 'Gốm Bát Tràng An', seller_name: 'Nguyễn An', member_since: '2026-03-10T02:00:00Z', product_count: 2, in_stock_count: 1 };
const product = (id: string, title: string) => ({ id, seller_id: 's1', category_id: 'c', sku_code: 'CER-2611-0001', title, description: 'Mô tả', condition: 'NEW', price_amount: '250000', main_image_ref: '/assets/x.webp', fixed_sale_enabled: true, auction_enabled: false, status: 'ACTIVE', version: 1, available_quantity: 3, category_name: 'Gốm', seller_name: 'Nguyễn An', moderation_status: 'APPROVED', moderation_reason: null, sale_mode: 'FIXED_PRICE' });
afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = ''; window.location.hash = ''; });

describe('Seller shop page', () => {
  it('shows the shop, its counts and only its products, each linking back to the shop', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => { urls.push(url); return json(url.includes('/shops/') ? shop : url.includes('/products') ? [product('p1', 'Bình gốm men ngọc'), product('p2', 'Đĩa gốm')] : []); }));
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ShopPage id="s1" /></QueryClientProvider>);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Gốm Bát Tràng An' })).toBeInTheDocument());
    await waitFor(() => expect(screen.getAllByTestId('product-card')).toHaveLength(2));
    expect(urls.some((u) => u.includes('/products?seller=s1'))).toBe(true);
    expect(screen.getAllByRole('link', { name: 'Xem cửa hàng Nguyễn An' })[0]).toHaveAttribute('href', '#/shops/s1');
    expect(screen.getByText('Đang bán').nextSibling).toHaveTextContent('2');
  });

  it('follows the shop, shows it in the buyer list, and removes it from that list', async () => {
    let followed = false;
    const fetch = vi.fn(async (url: string, options: RequestInit) => {
      if (url.includes('/shop-follows')) {
        if (options.method === 'PUT') followed = true;
        if (options.method === 'DELETE') followed = false;
        return json(followed ? [shop] : []);
      }
      if (url.includes('/reviews')) return json({ count: 0, average: 0, reviews: [] });
      return json(url.includes('/shops/') ? shop : []);
    });
    vi.stubGlobal('fetch', fetch);
    const provider = {
      signed: true, me: { id: 'buyer-id', email: '', full_name: 'Người mua', phone: '', delivery_address: null,
        status: 'ACTIVE' as const, version: 1, role: 'BUYER' as const, seller_approved: null, permissions: ['CART.MANAGE'] },
      pending: false, error: null, can: (p: string) => p === 'CART.MANAGE', workspace: 'buyer' as const, sellerReady: false,
    };
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SessionContext.Provider value={provider}><ShopPage id="s1" /><FollowedShopsPage /></SessionContext.Provider>
    </QueryClientProvider>);
    const follow = await screen.findByRole('button', { name: 'Theo dõi cửa hàng Gốm Bát Tràng An' });
    await waitFor(() => expect(follow).toBeEnabled());
    fireEvent.click(follow);
    const followedShop = await screen.findByRole('link', { name: 'Gốm Bát Tràng An' });
    expect(followedShop).toHaveAttribute('href', '#/shops/s1');
    fireEvent.click(screen.getAllByRole('button', { name: 'Bỏ theo dõi cửa hàng Gốm Bát Tràng An' }).at(-1)!);
    expect(await screen.findByText('Bạn chưa theo dõi cửa hàng nào.')).toBeVisible();
    expect(fetch.mock.calls.some(([url, options]) => url.endsWith('/shop-follows/s1') && options.method === 'DELETE')).toBe(true);
  });
});

describe('flyToCart', () => {
  it('does nothing harmful when there is no cart icon or no animation support', () => {
    document.body.innerHTML = '<div id="from"></div>';
    expect(() => flyToCart(document.getElementById('from'), '/x.webp')).not.toThrow();
  });

  it('flies a copy of the picture to the cart icon and removes it when it lands', () => {
    document.body.innerHTML = '<div id="from"></div><span data-cart-target></span>';
    let finish: (() => void) | undefined;
    const animate = vi.fn(() => ({ addEventListener: (name: string, cb: () => void) => { if (name === 'finish') finish = cb; } }));
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
    try {
      flyToCart(document.getElementById('from'), '/x.webp');
      expect(document.body.querySelectorAll('img[aria-hidden="true"]')).toHaveLength(1);
      finish?.();
      expect(document.body.querySelectorAll('img')).toHaveLength(0);
      expect(animate).toHaveBeenCalledTimes(2); // the flight, then the beat of the cart icon
    } finally { delete (HTMLElement.prototype as { animate?: unknown }).animate; }
  });

  it('keeps only the beat of the cart icon when the visitor prefers reduced motion', () => {
    document.body.innerHTML = '<div id="from"></div><span data-cart-target></span>';
    const animate = vi.fn();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
    try {
      flyToCart(document.getElementById('from'), '/x.webp');
      expect(document.body.querySelectorAll('img')).toHaveLength(0);
      expect(animate).toHaveBeenCalledTimes(1);
    } finally { delete (HTMLElement.prototype as { animate?: unknown }).animate; }
  });
});
