import { describe, expect, it } from 'vitest';
import { render, screen, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { EndedAuctionCard } from './EndedAuctionCard';
import { EditorProductSection } from './EditorProductSection';
import { useAuctionEditor, isCandidateEligible, orderCandidates } from '../hooks/useAuctionEditor';
import type { AuctionCandidate, AuctionEvent, EventQuota, SellerAuction } from '../types';

const mockSellerAuction = (overrides: Partial<SellerAuction> = {}): SellerAuction => ({
  id: 'auc-ended-001',
  product_id: 'prod-vintage-watch-99',
  status: 'NO_BIDS',
  starting_price: '8500000',
  bid_increment: '200000',
  starts_at: '2026-11-01T10:00:00Z',
  ends_at: '2026-11-01T11:00:00Z',
  highest_bid_id: null,
  winning_bid_id: null,
  product_title_snapshot: 'Đồng hồ Poljot De Luxe cổ',
  image_ref_snapshot: '/assets/stitch/strap.webp',
  shipping_fee_snapshot: '40000',
  settled_at: null,
  winner_payment_due_at: null,
  seller_id: 'seller-123',
  seller_name: 'Đồng Hồ Cổ Điển',
  highest_amount: null,
  bid_count: '0', bidder_count: '0',
  sku_snapshot: 'SKU-POLJOT-01',
  condition_snapshot: 'USED',
  product_description_snapshot: 'Máy lên dây cót 23 chân kính',
  created_at: '2026-11-01T09:00:00Z',
  event_id: 'evt-wednesday',
  order_id: null,
  buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
  ...overrides,
});

describe('EndedAuctionCard Relist button on NO_BIDS status', () => {
  it('displays "Mở lại phiên / Đăng ký phiên mới" button when lot status is NO_BIDS', () => {
    const lot = mockSellerAuction({ status: 'NO_BIDS' });
    render(<EndedAuctionCard a={lot} />);

    expect(screen.getByText('Không có lượt đặt — đơn vị giữ đã được nhả về khả dụng.')).toBeInTheDocument();

    const relistLink = screen.getByRole('link', { name: /Mở lại phiên \/ Đăng ký phiên mới/i });
    expect(relistLink).toBeInTheDocument();

    // Verify href contains product, startingPrice, increment query params
    const expectedHref = '#/seller/auctions/new?product=prod-vintage-watch-99&startingPrice=8500000&increment=200000';
    expect(relistLink).toHaveAttribute('href', expectedHref);
  });

  it('does NOT display relist button when lot has an order (e.g. WON)', () => {
    const lot = mockSellerAuction({
      status: 'WON',
      highest_amount: '12000000',
      bid_count: '15', bidder_count: '4',
      order_id: 'ord-winner-99',
    });
    render(<EndedAuctionCard a={lot} />);

    expect(screen.queryByRole('link', { name: /Mở lại phiên/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mở đơn kết quả →/i })).toBeInTheDocument();
  });

  it('does NOT display relist button when lot status is CANCELLED without order', () => {
    const lot = mockSellerAuction({
      status: 'CANCELLED',
      order_id: null,
    });
    render(<EndedAuctionCard a={lot} />);

    expect(screen.queryByRole('link', { name: /Mở lại phiên/i })).not.toBeInTheDocument();
    expect(screen.getByText('Không có đơn kết quả.')).toBeInTheDocument();
  });
});

describe('EditorProductSection candidate filtering by sale_type', () => {
  const candidates: AuctionCandidate[] = [
    {
      product_id: 'prod-auction-1',
      sku_code: 'SKU-AUC-01',
      title: 'Bình hoa gốm men lam độc bản',
      main_image_ref: '/bowl.webp',
      available_quantity: 1,
      ever_stocked: true,
      eligible: true,
      sale_type: 'AUCTION_ONLY',
      reasons: [],
    },
    {
      product_id: 'prod-direct-2',
      sku_code: 'SKU-DIR-02',
      title: 'Khăn lụa Vạn Phúc thủ công',
      main_image_ref: '/silk.webp',
      available_quantity: 10,
      ever_stocked: true,
      eligible: false,
      sale_type: 'DIRECT_SALE',
      reasons: [
        { code: 'AUCTION_NOT_ENABLED', message: 'Sản phẩm chưa bật hình thức đấu giá.', next_step: 'Đổi hình thức sang đấu giá.' },
      ],
    },
    {
      product_id: 'prod-direct-eligible-flag-mistake',
      sku_code: 'SKU-DIR-03',
      title: 'Trà sen Tây Hồ cao cấp',
      main_image_ref: '/tea.webp',
      available_quantity: 5,
      ever_stocked: true,
      eligible: true, // Marked eligible upstream, but sale_type is DIRECT_SALE -> must be blocked
      sale_type: 'DIRECT_SALE',
      reasons: [],
    },
  ];

  it('isCandidateEligible helper identifies AUCTION_ONLY and blocks DIRECT_SALE', () => {
    expect(isCandidateEligible(candidates[0])).toBe(true);
    expect(isCandidateEligible(candidates[1])).toBe(false);
    expect(isCandidateEligible(candidates[2])).toBe(false);
  });

  it('orderCandidates sorts eligible AUCTION_ONLY products to the front', () => {
    const ordered = orderCandidates(candidates);
    expect(ordered[0].product_id).toBe('prod-auction-1');
  });

  it('renders only AUCTION_ONLY eligible products in the select dropdown and places DIRECT_SALE in blocked', () => {
    render(
      <EditorProductSection
        id={undefined}
        candidates={candidates}
        productId="prod-auction-1"
        setProductId={() => undefined}
        product={undefined}
        pending={false}
        error={null}
      />
    );

    // Eligible dropdown should only contain prod-auction-1
    const picker = screen.getByTestId('auction-picker') as HTMLSelectElement;
    expect(picker).toBeInTheDocument();
    expect(picker.options).toHaveLength(1);
    expect(picker.options[0].value).toBe('prod-auction-1');
    expect(picker.textContent).toContain('Bình hoa gốm men lam độc bản');
    expect(picker.textContent).not.toContain('Khăn lụa Vạn Phúc');
    expect(picker.textContent).not.toContain('Trà sen Tây Hồ');

    // Blocked list should contain the 2 DIRECT_SALE items
    const blockedList = screen.getByTestId('auction-blocked');
    expect(blockedList).toBeInTheDocument();
    expect(blockedList.textContent).toContain('Khăn lụa Vạn Phúc thủ công');
    expect(blockedList.textContent).toContain('Trà sen Tây Hồ cao cấp');
  });
});

describe('useAuctionEditor prefilling query params (relist workflow)', () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  const mockEvents: AuctionEvent[] = [
    {
      id: 'evt-upcoming-01',
      slot_key: 'wed-01',
      kind: 'WEDNESDAY',
      starts_at: '2026-11-05T17:00:00Z',
      base_ends_at: '2026-11-05T18:00:00Z',
      phase: 'UPCOMING',
      lot_count: 2,
      running_lots: 0,
      server_time: '2026-11-04T12:00:00Z',
    },
  ];

  const mockQuota: EventQuota[] = [
    { event_id: 'evt-upcoming-01', limit: 5, used: 1, remaining: 4 },
  ];

  const candidateList: AuctionCandidate[] = [
    {
      product_id: 'prod-relist-123',
      sku_code: 'SKU-RL-123',
      title: 'Tranh Thủy Mặc',
      main_image_ref: '/paint.webp',
      available_quantity: 1,
      ever_stocked: true,
      eligible: true,
      sale_type: 'AUCTION_ONLY',
      reasons: [],
    },
  ];

  it('prefills product, startingPrice, and increment from query arguments without manual input', () => {
    const { result } = renderHook(
      () =>
        useAuctionEditor({
          userId: 'seller-abc',
          draft: undefined,
          candidates: candidateList,
          initialProduct: 'prod-relist-123',
          initialStartingPrice: '14500000',
          initialIncrement: '500000',
          events: mockEvents,
          quota: mockQuota,
        }),
      { wrapper }
    );

    // Product is preselected
    expect(result.current.productId).toBe('prod-relist-123');
    expect(result.current.product?.title).toBe('Tranh Thủy Mặc');

    // Price and increment are prefilled
    expect(result.current.price).toBe('14500000');
    expect(result.current.inc).toBe('500000');

    // Event is preselected to the upcoming event with quota
    expect(result.current.eventId).toBe('evt-upcoming-01');
  });

  it('falls back to sensible defaults when no prefill params are provided', () => {
    const { result } = renderHook(
      () =>
        useAuctionEditor({
          userId: 'seller-abc',
          draft: undefined,
          candidates: candidateList,
          initialProduct: '',
          events: mockEvents,
          quota: mockQuota,
        }),
      { wrapper }
    );

    expect(result.current.productId).toBe('prod-relist-123'); // first eligible product
    expect(result.current.price).toBe('100000'); // default price
    expect(result.current.inc).toBe('10000'); // default increment
    expect(result.current.eventId).toBe('evt-upcoming-01');
  });
});
