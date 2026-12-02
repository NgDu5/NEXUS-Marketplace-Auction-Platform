import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { relativeTime } from '../../../shared/lib/format';
import { BidHistory } from './BidHistory';
import { AuctionMedia } from './AuctionMedia';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AuctionDetail, BidLine } from '../types';

describe('relativeTime helper', () => {
  const base = new Date('2026-11-03T12:00:00Z').getTime();

  it('formats recent events under 45s as "vừa xong"', () => {
    expect(relativeTime(new Date(base - 10_000).toISOString(), new Date(base).toISOString())).toBe('vừa xong');
    expect(relativeTime(new Date(base - 44_000).toISOString(), new Date(base).toISOString())).toBe('vừa xong');
  });

  it('formats minutes ago', () => {
    expect(relativeTime(new Date(base - 120_000).toISOString(), new Date(base).toISOString())).toBe('2 phút trước');
    expect(relativeTime(new Date(base - 300_000).toISOString(), new Date(base).toISOString())).toBe('5 phút trước');
  });

  it('formats hours and days ago', () => {
    expect(relativeTime(new Date(base - 7200_000).toISOString(), new Date(base).toISOString())).toBe('2 giờ trước');
    expect(relativeTime(new Date(base - 86400_000 * 3).toISOString(), new Date(base).toISOString())).toBe('3 ngày trước');
  });

  it('handles invalid or empty timestamps safely', () => {
    expect(relativeTime(null)).toBe('—');
    expect(relativeTime(undefined)).toBe('—');
    expect(relativeTime('invalid-date')).toBe('—');
  });
});

describe('BidHistory redesign component', () => {
  const mockAuction = {
    id: 'auc-1',
    status: 'ACTIVE',
    starts_at: '2026-11-03T11:00:00Z',
    starting_price: '500000',
    bid_increment: '50000',
    server_time: '2026-11-03T12:05:00Z',
  } as unknown as AuctionDetail;

  const mockBids: BidLine[] = [
    {
      sequence_number: 2,
      bidder_label: 'Người dùng #88',
      amount: '650000',
      accepted_at: '2026-11-03T12:04:40Z', // 20s ago -> vừa xong
      mine: true,
    },
    {
      sequence_number: 1,
      bidder_label: 'Người dùng #42',
      amount: '600000',
      accepted_at: '2026-11-03T12:02:00Z', // 3m ago -> 3 phút trước
      mine: false,
    },
  ];

  it('renders table with Top 1 highlight and Bạn badge for user bid', () => {
    render(<BidHistory a={mockAuction} bids={mockBids} />);

    expect(screen.getByTestId('bid-history')).toBeInTheDocument();

    // Top 1 leader badge and text
    expect(screen.getByText('Top 1 cao nhất')).toBeInTheDocument();
    expect(screen.getByText('Top 1 dẫn đầu')).toBeInTheDocument();

    // "Bạn" badge for mine === true
    const youBadge = screen.getByText('Bạn');
    expect(youBadge).toBeInTheDocument();
    expect(youBadge.closest('span')).toHaveClass('bg-primary/20');

    // Other bidder label
    expect(screen.getByText('Người dùng #42')).toBeInTheDocument();

    // Relative times
    expect(screen.getByText('vừa xong')).toBeInTheDocument();
    expect(screen.getByText('3 phút trước')).toBeInTheDocument();

    // Status chip for second bid
    expect(screen.getByText('Bị vượt')).toBeInTheDocument();
  });

  it('renders overlay drawer collapsed at 74px with Top 1 crown, 3-char names, hover tooltip, and expands smoothly on toggle', () => {
    const richBids: BidLine[] = [
      { sequence_number: 3, bidder_label: 'Người dùng #88', amount: '700000', accepted_at: '2026-11-03T12:04:40Z', mine: false },
      { sequence_number: 2, bidder_label: 'Minh Anh', amount: '650000', accepted_at: '2026-11-03T12:03:00Z', mine: false },
      { sequence_number: 1, bidder_label: 'Lan Hương', amount: '600000', accepted_at: '2026-11-03T12:01:00Z', mine: false },
    ];
    render(<BidHistory a={mockAuction} bids={richBids} variant="overlay" />);

    const drawer = screen.getByTestId('bid-history');
    expect(drawer.className).toContain('w-[74px]');
    expect(drawer.className).toContain('backdrop-blur-[12px]');

    const toggle = screen.getByTestId('bid-drawer-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    // Only Top 1 item gets the floating golden crown badge
    expect(screen.getAllByTestId('top1-crown')).toHaveLength(1);
    expect(screen.getByText('Ngư...')).toBeInTheDocument();
    expect(screen.getByText('Min...')).toBeInTheDocument();
    expect(screen.getByText('Lan...')).toBeInTheDocument();

    // Hovering collapsed item shows portal tooltip with full name, amount, and timestamp
    fireEvent.mouseEnter(screen.getByTestId('bid-collapsed-top1'));
    const tooltip = screen.getByTestId('bid-drawer-item-tooltip');
    expect(tooltip).toHaveTextContent('Người dùng #88');
    expect(tooltip).toHaveTextContent('700.000 ₫');
    expect(tooltip).toHaveTextContent('vừa xong');
    fireEvent.mouseLeave(screen.getByTestId('bid-collapsed-top1'));
    expect(screen.queryByTestId('bid-drawer-item-tooltip')).toBeNull();

    // Clicking toggle expands drawer leftward with full details and footer
    fireEvent.click(toggle);
    expect(screen.getByTestId('bid-drawer-toggle')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Top 1 dẫn đầu')).toBeInTheDocument();
    expect(screen.getByText('Khởi điểm')).toBeInTheDocument();
    expect(screen.getByText('Tổng cộng 3 lượt trả giá')).toBeInTheDocument();
    expect(screen.getByText(/Bước giá: 50\.000 ₫/)).toBeInTheDocument();

    // Escape collapses back
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTestId('bid-drawer-toggle')).toHaveAttribute('aria-expanded', 'false');
  });

  it('removes legacy seller header bar above AuctionMedia and keeps overlay inside the artwork frame', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const lot = {
      ...mockAuction,
      product_id: '',
      product_title_snapshot: 'Đồng hồ cơ cổ',
      product_description_snapshot: 'Chạy chuẩn giờ',
      condition_snapshot: 'NEW',
      image_ref_snapshot: '/assets/watch.webp',
      bids: mockBids,
    } as AuctionDetail;
    render(
      <QueryClientProvider client={client}>
        <AuctionMedia a={lot} bids={mockBids} />
      </QueryClientProvider>,
    );
    expect(screen.queryByText(/Thông tin và ảnh do người bán cung cấp/i)).toBeNull();
    expect(screen.getByText('Đồng hồ cơ cổ')).toBeInTheDocument();
    expect(screen.getByTestId('bid-history')).toBeInTheDocument();
  });
});
