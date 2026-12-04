import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Auction } from '../types';
import { FeaturedAuction } from './FeaturedAuction';

const lot: Auction = {
  id: 'auc-1',
  product_id: 'prod-1',
  status: 'ACTIVE',
  starting_price: '1000000',
  bid_increment: '50000',
  starts_at: '2026-12-01T00:00:00Z',
  ends_at: new Date(Date.now() + 3600_000).toISOString(),
  highest_bid_id: null,
  winning_bid_id: null,
  product_title_snapshot: 'Ấm tử sa cổ',
  image_ref_snapshot: '/assets/cover.webp',
  shipping_fee_snapshot: '30000',
  settled_at: null,
  winner_payment_due_at: null,
  seller_id: 's1',
  seller_name: 'Người bán A',
  highest_amount: '1200000',
  bid_count: '4',
  bidder_count: '2',
  sku_snapshot: 'SKU-1',
  condition_snapshot: 'NEW',
  product_description_snapshot: 'Mô tả sản phẩm',
  created_at: '2026-12-01T00:00:00Z',
  event_id: 'ev-1',
  buy_now_price: null,
  reserve_price: null,
  reserve_status: 'NONE',
  buy_now_available: false,
  bought_now: false,
  auto_relist_remaining: 0,
  relist_count: 0,
  relist_of: null,
};

describe('FeaturedAuction multi-image cycle', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('cycles through product gallery photos every 5 seconds when more than 1 image exists', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              id: 'prod-1',
              main_image_ref: '/assets/cover.webp',
              gallery: ['/assets/angle-2.webp'],
            }),
            { status: 200 },
          ),
        ),
      ),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FeaturedAuction featured={lot} />
      </QueryClientProvider>,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });

    expect(screen.getByTestId('featured-photo-dots')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ấm tử sa cổ' })).toHaveAttribute('src', '/assets/cover.webp');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.getByRole('img', { name: 'Ấm tử sa cổ' })).toHaveAttribute('src', '/assets/angle-2.webp');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.getByRole('img', { name: 'Ấm tử sa cổ' })).toHaveAttribute('src', '/assets/cover.webp');
  });

  it('hides indicator dots when only a single cover image is present', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              id: 'prod-1',
              main_image_ref: '/assets/cover.webp',
              gallery: [],
            }),
            { status: 200 },
          ),
        ),
      ),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FeaturedAuction featured={lot} />
      </QueryClientProvider>,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.queryByTestId('featured-photo-dots')).toBeNull();
  });
});
