import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { relativeTime } from '../../../shared/lib/format';
import { BidHistory } from './BidHistory';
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
});
