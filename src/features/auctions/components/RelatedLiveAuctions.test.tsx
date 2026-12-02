import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Auction } from '../types';
import { RelatedLiveAuctions } from './RelatedLiveAuctions';

const makeAuction = (id: string, overrides: Partial<Auction> = {}): Auction =>
  ({
    id,
    product_id: `prod-${id}`,
    status: 'ACTIVE',
    starting_price: '500000',
    bid_increment: '50000',
    starts_at: '2026-12-01T00:00:00Z',
    ends_at: new Date(Date.now() + 3600_000).toISOString(),
    highest_bid_id: null,
    winning_bid_id: null,
    product_title_snapshot: `Tác phẩm ${id}`,
    image_ref_snapshot: `/img-${id}.webp`,
    shipping_fee_snapshot: '30000',
    settled_at: null,
    winner_payment_due_at: null,
    seller_id: 's1',
    seller_name: 'Người bán A',
    highest_amount: '750000',
    bid_count: '3',
    bidder_count: '2',
    sku_snapshot: `SKU-${id}`,
    condition_snapshot: 'NEW',
    product_description_snapshot: 'Mô tả tác phẩm đấu giá',
    created_at: '2026-12-01T00:00:00Z',
    event_id: 'ev1',
    buy_now_price: null,
    reserve_price: null,
    reserve_status: 'NONE',
    buy_now_available: false,
    bought_now: false,
    auto_relist_remaining: 0,
    relist_count: 0,
    relist_of: null,
    ...overrides,
  }) as Auction;

describe('RelatedLiveAuctions', () => {
  it('renders the section heading with nx-page-title styling and live auction cards', () => {
    render(
      <RelatedLiveAuctions
        items={[
          makeAuction('lot-1', { product_title_snapshot: 'Bình gốm cổ', bid_count: '5', highest_amount: '1200000' }),
          makeAuction('lot-2', { product_title_snapshot: 'Đồng hồ xưa', bid_count: '0', highest_amount: null, starting_price: '800000' }),
        ]}
      />,
    );

    const heading = screen.getByRole('heading', { level: 2, name: 'Có thể bạn sẽ quan tâm...' });
    expect(heading).toHaveClass('nx-page-title');

    expect(screen.getAllByText('Đang diễn ra')).toHaveLength(2);
    expect(screen.getByText('Bình gốm cổ').closest('a')).toHaveAttribute('href', '#/auctions/lot-1');
    expect(screen.getByText('1.200.000 ₫')).toBeInTheDocument();
    expect(screen.getByText('Giá cao nhất')).toBeInTheDocument();

    expect(screen.getByText('Đồng hồ xưa').closest('a')).toHaveAttribute('href', '#/auctions/lot-2');
    expect(screen.getByText('800.000 ₫')).toBeInTheDocument();
    expect(screen.getByText('Giá khởi điểm')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Xem tất cả phiên/i })).toHaveAttribute('href', '#/auctions');
  });

  it('renders a helpful empty state when no other live auctions are running', () => {
    render(<RelatedLiveAuctions items={[]} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Có thể bạn sẽ quan tâm...' })).toBeInTheDocument();
    expect(screen.getByText('Hiện chưa có phiên đấu giá nào khác đang diễn ra.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Khám phá lịch đấu giá/i })).toHaveAttribute('href', '#/auctions');
  });

  it('renders skeleton placeholders while loading', () => {
    const { container } = render(<RelatedLiveAuctions items={[]} pending />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);
  });
});
