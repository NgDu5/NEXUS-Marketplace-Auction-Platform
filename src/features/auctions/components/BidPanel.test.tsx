import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../../app/providers/SessionProvider';
import type { AuctionDetail } from '../types';
import { BidPanel } from './BidPanel';

const auction = { id: 'a1', status: 'ACTIVE', starting_price: '1000000', bid_increment: '100000', highest_amount: null, shipping_fee_snapshot: '30000', ends_at: new Date(Date.now() + 600000).toISOString(), bids: [] } as unknown as AuctionDetail;

const hidingAncestors = (el: HTMLElement) => {
  const found: string[] = [];
  for (let n: HTMLElement | null = el; n; n = n.parentElement) if (/(^|\s)(hidden|invisible|sr-only)(\s|$)|(^|\s)(max-)?(sm|md|lg|xl):(hidden|invisible)/.test(n.className?.toString() ?? '')) found.push(n.className.toString());
  return found;
};

describe('R01 bid form at every width', () => {
  it('is never hidden by a responsive class when the buyer may bid', () => {
    sessionStorage.setItem('nexus.session', 'x');
    const client = new QueryClient();
    render(<QueryClientProvider client={client}><SessionProvider><BidPanel a={auction} id="a1" lead="1000000" leading={false} access={{ open: true, own: false, canBid: true }} initial={undefined} /></SessionProvider></QueryClientProvider>);
    const form = screen.getByTestId('bid-form');
    expect(hidingAncestors(form)).toEqual([]);
    sessionStorage.clear();
  });

  it('renders unified header, reflects leading/owner state on CTA without duplicate alert banners, and uses one-line footer', () => {
    sessionStorage.setItem('nexus.session', 'x');
    try {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      const { rerender } = render(
        <QueryClientProvider client={client}>
          <SessionProvider>
            <BidPanel a={auction} id="a1" lead="1000000" leading={true} access={{ open: true, own: false, canBid: true }} initial={undefined} />
          </SessionProvider>
        </QueryClientProvider>,
      );

      expect(screen.getByTestId('bid-price-header')).toBeInTheDocument();
      expect(screen.getByTestId('lead-price')).toHaveTextContent('1.000.000 ₫');
      expect(screen.getByTestId('min-price')).toHaveTextContent('1.000.000 ₫');
      expect(screen.queryByText(/chưa thể đặt giá tiếp/i)).toBeNull();
      const cta = screen.getByRole('button', { name: /Bạn đang dẫn đầu phiên/i });
      expect(cta).toBeDisabled();
      expect(screen.getByTestId('bid-panel-footer')).toHaveTextContent('Phí vận chuyển: 30.000 ₫ · Thanh toán khi thắng phiên');

      rerender(
        <QueryClientProvider client={client}>
          <SessionProvider>
            <BidPanel a={auction} id="a1" lead="1000000" leading={false} access={{ open: true, own: true, canBid: false }} initial={undefined} />
          </SessionProvider>
        </QueryClientProvider>,
      );
      expect(screen.queryByText(/người bán không được đặt giá/i)).toBeNull();
      expect(screen.getByTestId('bid-cta-disabled')).toHaveTextContent('Đây là phiên của bạn');
    } finally {
      sessionStorage.clear();
    }
  });
});
