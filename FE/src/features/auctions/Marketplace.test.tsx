import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AuctionDetail } from './types';
import { BuyNowButton, ReserveChip } from './components/BuyNowButton';
import { EndedBanner } from './components/EndedBanner';
import { sellerGroups } from './model';

const base: AuctionDetail = {
  id: 'a1', product_id: 'p1', status: 'ACTIVE', starting_price: '100000', bid_increment: '10000', starts_at: '2026-11-05T00:00:00Z', ends_at: '2026-11-06T00:00:00Z', highest_bid_id: null, winning_bid_id: null,
  product_title_snapshot: 'Bình gốm', image_ref_snapshot: '/assets/stitch/bowl.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop', highest_amount: null,
  bid_count: '0', bidder_count: '0', sku_snapshot: '123456789', condition_snapshot: 'NEW', product_description_snapshot: '', created_at: '2026-11-04T00:00:00Z', event_id: null,
  buy_now_price: '200000', reserve_price: null, reserve_status: 'NONE', buy_now_available: true, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
  bids: [], extensions: [], server_time: '2026-11-05T01:00:00Z',
};
const wrap = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>);

describe('buy-it-now and reserve on the auction page', () => {
  it('offers buy-it-now only while the server says it is available', () => {
    const { rerender } = wrap(<BuyNowButton a={base} />);
    expect(screen.getByTestId('buy-now')).toHaveTextContent('200.000');
    rerender(<QueryClientProvider client={new QueryClient()}><BuyNowButton a={{ ...base, buy_now_available: false }} /></QueryClientProvider>);
    expect(screen.queryByTestId('buy-now')).toBeNull();
    rerender(<QueryClientProvider client={new QueryClient()}><BuyNowButton a={{ ...base, buy_now_price: null }} /></QueryClientProvider>);
    expect(screen.queryByTestId('buy-now')).toBeNull();
  });

  it('tells the bidder only whether the secret reserve is met, never its value', () => {
    const { rerender } = wrap(<ReserveChip a={{ ...base, reserve_status: 'NOT_MET' }} />);
    expect(screen.getByTestId('reserve-chip')).toHaveTextContent('chưa đạt');
    rerender(<ReserveChip a={{ ...base, reserve_status: 'MET' }} />);
    expect(screen.getByTestId('reserve-chip')).toHaveTextContent('Đã đạt giá sàn');
    rerender(<ReserveChip a={{ ...base, reserve_status: 'NONE' }} />);
    expect(screen.queryByTestId('reserve-chip')).toBeNull();
  });

  it('explains a lot that ended below its reserve and announces the automatic relist', () => {
    wrap(<EndedBanner a={{ ...base, status: 'RESERVE_NOT_MET', auto_relist_remaining: 1 }} mine={false} />);
    expect(screen.getByText(/chưa đạt giá sàn/i)).toBeInTheDocument();
    expect(screen.getByText(/tự đăng lại vào phiên chung kế tiếp/)).toBeInTheDocument();
  });

  it('counts a reserve-not-met lot as an ended lot without a sale for the seller', () => {
    const lots = [{ ...base, status: 'RESERVE_NOT_MET' as const, order_id: null }, { ...base, id: 'a2', status: 'NO_BIDS' as const, order_id: null }, { ...base, id: 'a3', status: 'WON' as const, order_id: 'o1' }];
    const g = sellerGroups(lots);
    expect(g.ended).toHaveLength(3);
    expect(g.noBids).toBe(2);
    expect(g.won).toBe(1);
  });
});
