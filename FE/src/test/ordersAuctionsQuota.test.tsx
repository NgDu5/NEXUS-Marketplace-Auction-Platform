import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import {
  filterOrders,
  orderStatusLabel,
  orderTotals,
} from '../features/orders/model';
import { OrderFilterBar } from '../features/orders/components/OrderFilterBar';
import { EndedAuctionCard } from '../features/auctions/components/EndedAuctionCard';
import { EditorProductSection } from '../features/auctions/components/EditorProductSection';
import {
  useAuctionEditor,
  isCandidateEligible,
} from '../features/auctions/hooks/useAuctionEditor';
import { EventPicker } from '../features/auctions/components/EventPicker';
import { defaultEventId, slotsLeft } from '../features/auctions/model';

import type { OrderStatus, OrderSummary } from '../features/orders/types';
import type {
  AuctionCandidate,
  AuctionEvent,
  EventQuota,
  SellerAuction,
} from '../features/auctions/types';

// FIXTURES

const makeOrder = (o: Partial<OrderSummary>): OrderSummary => ({
  id: 'ord-0',
  order_number: 'NEX-2026-0000',
  first_title: 'Sản phẩm',
  first_sku: 'SKU-000',
  status: 'AWAITING_PAYMENT',
  item_count: '1',
  total_amount: '1000000',
  shipping_fee: '30000',
  created_at: '2026-11-01T10:00:00Z',
  source: 'AUCTION',
  payment_review_status: 'NONE',
  buyer_id: 'b-1',
  seller_id: 's-1',
  seller_name_snapshot: 'Shop',
  auction_id: null,
  payment_due_at: null,
  paid_at: null,
  handed_over_at: null,
  delivered_at: null,
  completed_at: null,
  cancelled_at: null,
  refunded_at: null,
  first_image_ref: '/img.webp',
  reconciliation_review_required: false,
  ...o,
} as OrderSummary);

const sampleOrders: OrderSummary[] = [
  makeOrder({
    id: 'ord-001',
    order_number: 'NEX-2026-0001',
    first_title: 'Đồng hồ cơ Thụy Sĩ Vintage 1970',
    first_sku: 'SKU-WATCH-001',
    status: 'AWAITING_PAYMENT',
    item_count: '1',
    total_amount: '5000000',
    shipping_fee: '50000',
    created_at: '2026-11-01T10:00:00Z',
    source: 'AUCTION',
    payment_review_status: 'NONE',
    buyer_id: 'b-1',
    seller_id: 's-1',
  }),
  makeOrder({
    id: 'ord-002',
    order_number: 'NEX-2026-0002',
    first_title: 'Túi da Epsom thủ công cao cấp',
    first_sku: 'SKU-BAG-002',
    status: 'PAID',
    item_count: '1',
    total_amount: '12000000',
    shipping_fee: '60000',
    created_at: '2026-11-02T11:00:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'NONE',
    buyer_id: 'b-2',
    seller_id: 's-1',
  }),
  makeOrder({
    id: 'ord-003',
    order_number: 'NEX-2026-0003',
    first_title: 'Tranh sơn mài Cố đô Huế',
    first_sku: 'SKU-ART-003',
    status: 'PREPARING',
    item_count: '1',
    total_amount: '8500000',
    shipping_fee: '100000',
    created_at: '2026-11-02T14:30:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'NONE',
    buyer_id: 'b-1',
    seller_id: 's-2',
  }),
  makeOrder({
    id: 'ord-004',
    order_number: 'NEX-2026-0004',
    first_title: 'Bình gốm men lam Bát Tràng thế kỷ 19',
    first_sku: 'SKU-CERAMIC-004',
    status: 'IN_DELIVERY',
    item_count: '1',
    total_amount: '3500000',
    shipping_fee: '40000',
    created_at: '2026-11-03T09:00:00Z',
    source: 'AUCTION',
    payment_review_status: 'NONE',
    buyer_id: 'b-3',
    seller_id: 's-1',
  }),
  makeOrder({
    id: 'ord-005',
    order_number: 'NEX-2026-0005',
    first_title: 'Bút máy mạ vàng Parker Sonnet',
    first_sku: 'SKU-PEN-005',
    status: 'DELIVERED',
    item_count: '1',
    total_amount: '2200000',
    shipping_fee: '30000',
    created_at: '2026-11-03T12:00:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'NONE',
    buyer_id: 'b-2',
    seller_id: 's-2',
  }),
  makeOrder({
    id: 'ord-006',
    order_number: 'NEX-2026-0006',
    first_title: 'Bộ ấm chén tử sa Nghi Hưng',
    first_sku: 'SKU-TEA-006',
    status: 'COMPLETED',
    item_count: '1',
    total_amount: '4800000',
    shipping_fee: '50000',
    created_at: '2026-11-03T14:00:00Z',
    source: 'AUCTION',
    payment_review_status: 'NONE',
    buyer_id: 'b-1',
    seller_id: 's-1',
  }),
  makeOrder({
    id: 'ord-007',
    order_number: 'NEX-2026-0007',
    first_title: 'Tượng Phật đồng phong cách Gandhara',
    first_sku: 'SKU-STATUE-007',
    status: 'CANCELLED',
    item_count: '1',
    total_amount: '18000000',
    shipping_fee: '150000',
    created_at: '2026-11-03T15:30:00Z',
    source: 'AUCTION',
    payment_review_status: 'REQUIRED',
    buyer_id: 'b-4',
    seller_id: 's-2',
  }),
  makeOrder({
    id: 'ord-008',
    order_number: 'NEX-2026-0008',
    first_title: 'Khăn choàng lụa tơ tằm Hà Đông',
    first_sku: 'SKU-SILK-008',
    status: 'REFUNDED',
    item_count: '1',
    total_amount: '1500000',
    shipping_fee: '30000',
    created_at: '2026-11-03T16:00:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'REQUIRED',
    buyer_id: 'b-5',
    seller_id: 's-1',
  }),
];

const createSellerAuction = (overrides: Partial<SellerAuction> = {}): SellerAuction => ({
  id: 'auc-001',
  product_id: 'prod-watch-99',
  status: 'NO_BIDS',
  starting_price: '5000000',
  bid_increment: '200000',
  starts_at: '2026-11-01T10:00:00Z',
  ends_at: '2026-11-01T11:00:00Z',
  highest_bid_id: null,
  winning_bid_id: null,
  product_title_snapshot: 'Đồng hồ Poljot cổ',
  image_ref_snapshot: '/watch.webp',
  shipping_fee_snapshot: '40000',
  settled_at: null,
  winner_payment_due_at: null,
  seller_id: 'seller-1',
  seller_name: 'Shop Cổ Điển',
  highest_amount: null,
  bid_count: '0', bidder_count: '0',
  sku_snapshot: 'SKU-POLJOT-01',
  condition_snapshot: 'USED',
  product_description_snapshot: 'Đồng hồ nguyên bản',
  created_at: '2026-11-01T09:00:00Z',
  event_id: 'evt-1',
  order_id: null,
  buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
  ...overrides,
});

describe('Order lists, relisting and event quotas', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  describe('order filtering and search', () => {
    it('handles various whitespace and empty search queries', () => {
      // Empty string returns full list
      expect(filterOrders(sampleOrders, 'all', '').length).toBe(sampleOrders.length);

      // Spaces, tabs, and newlines
      expect(filterOrders(sampleOrders, 'all', '    ').length).toBe(sampleOrders.length);
      expect(filterOrders(sampleOrders, 'all', '\t  \n  \r').length).toBe(sampleOrders.length);

      // Leading and trailing whitespace with real query
      const trimmedResults = filterOrders(sampleOrders, 'all', '   NEX-2026-0002   ');
      expect(trimmedResults.length).toBe(1);
      expect(trimmedResults[0].id).toBe('ord-002');
    });

    it('matches Vietnamese accents and diacritics case-insensitively', () => {
      // Matching uppercase vs lowercase Vietnamese accents
      const lowerQuery = filterOrders(sampleOrders, 'all', 'đồng hồ');
      expect(lowerQuery.length).toBe(1);
      expect(lowerQuery[0].order_number).toBe('NEX-2026-0001');

      const upperQuery = filterOrders(sampleOrders, 'all', 'ĐỒNG HỒ');
      expect(upperQuery.length).toBe(1);
      expect(upperQuery[0].order_number).toBe('NEX-2026-0001');

      // Partial accent phrase
      const partialAccent = filterOrders(sampleOrders, 'all', 'sơn mài');
      expect(partialAccent.length).toBe(1);
      expect(partialAccent[0].order_number).toBe('NEX-2026-0003');

      // Hue accent
      const hueQuery = filterOrders(sampleOrders, 'all', 'Cố đô Huế');
      expect(hueQuery.length).toBe(1);
    });

    it('safely handles regex meta-characters and injection-like strings without throwing', () => {
      const maliciousQueries = [
        '.*+?^${}()|[]\\',
        '[a-z]+',
        '(.*)',
        '<script>alert("XSS")</script>',
        "' OR '1'='1",
        'SELECT * FROM orders;',
        '\\n\\r\\t',
        '!@#$%^&*()_+~`{}[]:";\'<>?,./',
      ];

      for (const query of maliciousQueries) {
        expect(() => filterOrders(sampleOrders, 'all', query)).not.toThrow();
        const res = filterOrders(sampleOrders, 'all', query);
        expect(Array.isArray(res)).toBe(true);
      }
    });

    it('verifies all 6 standardized status labels and filter tab groupings', () => {
      // Check 6 core status labels
      expect(orderStatusLabel('AWAITING_PAYMENT')).toBe('Chờ thanh toán');
      expect(orderStatusLabel('PAID')).toBe('Đang chuẩn bị');
      expect(orderStatusLabel('PREPARING')).toBe('Đang chuẩn bị');
      expect(orderStatusLabel('IN_DELIVERY')).toBe('Đang giao');
      expect(orderStatusLabel('DELIVERED')).toBe('Đã giao');
      expect(orderStatusLabel('COMPLETED')).toBe('Hoàn tất');
      expect(orderStatusLabel('CANCELLED')).toBe('Đã hủy');
      expect(orderStatusLabel('REFUNDED')).toBe('Đã hoàn tiền');

      // PROCESSING filter tab groups both PAID and PREPARING
      const processingOrders = filterOrders(sampleOrders, 'PROCESSING', '');
      expect(processingOrders.length).toBe(2);
      expect(processingOrders.map((o) => o.status)).toEqual(['PAID', 'PREPARING']);

      // REVIEW filter tab filters by payment_review_status === REQUIRED
      const reviewOrders = filterOrders(sampleOrders, 'REVIEW', '');
      expect(reviewOrders.length).toBe(2);
      expect(reviewOrders.every((o) => o.payment_review_status === 'REQUIRED')).toBe(true);
    });

    it('distinguishes OrderFilterBar between Buyer view and Seller view (REVIEW tab hidden for buyer)', () => {
      const { unmount: unmountBuyer } = render(
        <OrderFilterBar
          view="buy"
          filter="all"
          base="orders"
          text=""
          setText={() => undefined}
          all={sampleOrders}
          review={2}
        />
      );

      // Buyer view should NOT show "Cần đối soát"
      expect(screen.queryByText(/Cần đối soát/)).not.toBeInTheDocument();
      unmountBuyer();

      // Seller view MUST show "Cần đối soát"
      render(
        <OrderFilterBar
          view="sell"
          filter="all"
          base="seller/orders"
          text=""
          setText={() => undefined}
          all={sampleOrders}
          review={2}
        />
      );

      expect(screen.getByText(/Cần đối soát \(2\)/)).toBeInTheDocument();
    });

    it('preserves orderTotals accuracy regardless of search query', () => {
      const totals = orderTotals(sampleOrders);
      // Cancelled (18M) and Refunded (1.5M) excluded from totalValue
      // 5M + 12M + 8.5M + 3.5M + 2.2M + 4.8M = 36M
      expect(totals.totalValue).toBe(36000000n);
      expect(totals.awaiting).toBe(1);
      expect(totals.review).toBe(2);
    });
  });

  // 3. RELIST FLOW ON NO_BIDS LOTS ADVERSARIAL TESTS
  describe('relisting lots that ended without bids', () => {
    it('renders "Mở lại phiên / Đăng ký phiên mới" button ONLY for NO_BIDS lots without order', () => {
      // 1. NO_BIDS lot
      const noBidsLot = createSellerAuction({ status: 'NO_BIDS', order_id: null });
      const { unmount: unmountNoBids } = render(<EndedAuctionCard a={noBidsLot} />);

      const relistBtn = screen.getByRole('link', { name: /Mở lại phiên \/ Đăng ký phiên mới/ });
      expect(relistBtn).toBeInTheDocument();
      expect(relistBtn).toHaveAttribute(
        'href',
        '#/seller/auctions/new?product=prod-watch-99&startingPrice=5000000&increment=200000'
      );
      unmountNoBids();

      // 2. WON lot with order
      const wonLot = createSellerAuction({ status: 'WON', order_id: 'ord-won-123' });
      const { unmount: unmountWon } = render(<EndedAuctionCard a={wonLot} />);
      expect(screen.queryByRole('link', { name: /Mở lại phiên/ })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Mở đơn kết quả/ })).toBeInTheDocument();
      unmountWon();

      // 3. CANCELLED lot without order
      const cancelledLot = createSellerAuction({ status: 'CANCELLED', order_id: null });
      render(<EndedAuctionCard a={cancelledLot} />);
      expect(screen.queryByRole('link', { name: /Mở lại phiên/ })).not.toBeInTheDocument();
    });

    it('prefills product, price, increment, and auto-selects available event in useAuctionEditor', () => {
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const candidateList: AuctionCandidate[] = [
        {
          product_id: 'prod-watch-99',
          sku_code: 'SKU-WATCH-99',
          title: 'Đồng hồ Poljot cổ',
          main_image_ref: '/watch.webp',
          available_quantity: 1,
          ever_stocked: true,
          eligible: true,
          sale_type: 'AUCTION_ONLY',
          reasons: [],
        },
      ];

      const events: AuctionEvent[] = [
        {
          id: 'evt-wednesday',
          slot_key: 'wed',
          kind: 'WEDNESDAY',
          starts_at: '2026-11-05T17:00:00Z',
          base_ends_at: '2026-11-05T18:00:00Z',
          phase: 'UPCOMING',
          lot_count: 1,
          running_lots: 0,
          server_time: '2026-11-04T12:00:00Z',
        },
      ];

      const quota: EventQuota[] = [
        { event_id: 'evt-wednesday', limit: 5, used: 2, remaining: 3 },
      ];

      const { result } = renderHook(
        () =>
          useAuctionEditor({
            userId: 'seller-1',
            draft: undefined,
            candidates: candidateList,
            initialProduct: 'prod-watch-99',
            initialStartingPrice: '5000000',
            initialIncrement: '200000',
            events,
            quota,
          }),
        { wrapper }
      );

      expect(result.current.productId).toBe('prod-watch-99');
      expect(result.current.price).toBe('5000000');
      expect(result.current.inc).toBe('200000');
      expect(result.current.eventId).toBe('evt-wednesday');
      expect(result.current.product?.title).toBe('Đồng hồ Poljot cổ');
    });

    it('strictly excludes DIRECT_SALE candidates from the auction picker dropdown and blocks them', () => {
      const mixedCandidates: AuctionCandidate[] = [
        {
          product_id: 'prod-auction-only',
          sku_code: 'SKU-A1',
          title: 'Lô đấu giá ngọc bích',
          main_image_ref: '/gem.webp',
          available_quantity: 1,
          ever_stocked: true,
          eligible: true,
          sale_type: 'AUCTION_ONLY',
          reasons: [],
        },
        {
          product_id: 'prod-direct-sale',
          sku_code: 'SKU-D1',
          title: 'Sản phẩm mua ngay',
          main_image_ref: '/buy.webp',
          available_quantity: 5,
          ever_stocked: true,
          eligible: true, // Upstream or legacy flagged as true, but sale_type is DIRECT_SALE!
          sale_type: 'DIRECT_SALE',
          reasons: [],
        },
      ];

      // Verification via helper
      expect(isCandidateEligible(mixedCandidates[0])).toBe(true);
      expect(isCandidateEligible(mixedCandidates[1])).toBe(false);

      // Rendering check
      render(
        <EditorProductSection
          id={undefined}
          candidates={mixedCandidates}
          productId="prod-auction-only"
          setProductId={() => undefined}
          product={undefined}
          pending={false}
          error={null}
        />
      );

      const picker = screen.getByTestId('auction-picker') as HTMLSelectElement;
      expect(picker.options).toHaveLength(1);
      expect(picker.options[0].value).toBe('prod-auction-only');

      const blockedSection = screen.getByTestId('auction-blocked');
      expect(blockedSection).toHaveTextContent('Sản phẩm mua ngay');
      expect(blockedSection).toHaveTextContent('Sản phẩm chưa bật hình thức đấu giá (DIRECT_SALE)');
    });
  });

  describe('event quota in the picker', () => {
    const makeEvent = (id: string, phase: AuctionEvent['phase']): AuctionEvent => ({
      id,
      slot_key: id,
      kind: 'WEDNESDAY',
      starts_at: '2026-11-05T17:00:00Z',
      base_ends_at: '2026-11-05T18:00:00Z',
      phase,
      lot_count: 0,
      running_lots: 0,
      server_time: '2026-11-04T12:00:00Z',
    });

    it('renders dynamic quota limits (used/limit) accurately when limit > 3 and limit < 3', () => {
      const events: AuctionEvent[] = [
        makeEvent('evt-large-limit', 'UPCOMING'),
        makeEvent('evt-small-limit', 'UPCOMING'),
      ];

      const quota: EventQuota[] = [
        { event_id: 'evt-large-limit', limit: 10, used: 4, remaining: 6 },
        { event_id: 'evt-small-limit', limit: 1, used: 1, remaining: 0 },
      ];

      render(
        <EventPicker
          events={events}
          quota={quota}
          value=""
          onChange={() => undefined}
        />
      );

      expect(screen.getByText(/Đã đăng 4\/10 sản phẩm · còn 6 suất/)).toBeInTheDocument();
      expect(screen.getByText(/Đã đăng 1\/1 sản phẩm — hết suất/)).toBeInTheDocument();

      const radios = screen.getAllByRole('radio') as HTMLInputElement[];
      expect(radios[0]).toBeEnabled();
      expect(radios[1]).toBeDisabled();
    });

    it('falls back to default limit = 3 and used = 0 when event has no quota entry', () => {
      const events: AuctionEvent[] = [makeEvent('evt-no-entry', 'UPCOMING')];
      const emptyQuota: EventQuota[] = [];

      render(
        <EventPicker
          events={events}
          quota={emptyQuota}
          value=""
          onChange={() => undefined}
        />
      );

      expect(screen.getByText(/Đã đăng 0\/3 sản phẩm · còn 3 suất/)).toBeInTheDocument();
      expect(slotsLeft(emptyQuota, 'evt-no-entry')).toBe(3);
    });

    it('skips full events and automatically picks next upcoming event with quota in defaultEventId', () => {
      const events: AuctionEvent[] = [
        makeEvent('evt-full', 'RUNNING'),
        makeEvent('evt-open', 'UPCOMING'),
      ];

      const quota: EventQuota[] = [
        { event_id: 'evt-full', limit: 5, used: 5, remaining: 0 },
        { event_id: 'evt-open', limit: 5, used: 1, remaining: 4 },
      ];

      expect(defaultEventId(events, quota)).toBe('evt-open');
    });

    it('returns empty string when all joinable events are full', () => {
      const events: AuctionEvent[] = [
        makeEvent('evt-1', 'RUNNING'),
        makeEvent('evt-2', 'UPCOMING'),
      ];

      const quota: EventQuota[] = [
        { event_id: 'evt-1', limit: 3, used: 3, remaining: 0 },
        { event_id: 'evt-2', limit: 3, used: 3, remaining: 0 },
      ];

      expect(defaultEventId(events, quota)).toBe('');
    });

    it('triggers onChange only when clicking an available event; ignores full events', () => {
      const events: AuctionEvent[] = [
        makeEvent('evt-available', 'UPCOMING'),
        makeEvent('evt-exhausted', 'UPCOMING'),
      ];

      const quota: EventQuota[] = [
        { event_id: 'evt-available', limit: 4, used: 1, remaining: 3 },
        { event_id: 'evt-exhausted', limit: 4, used: 4, remaining: 0 },
      ];

      const onChangeMock = vi.fn();
      render(
        <EventPicker
          events={events}
          quota={quota}
          value=""
          onChange={onChangeMock}
        />
      );

      const [radioAvailable, radioExhausted] = screen.getAllByRole('radio');

      fireEvent.click(radioExhausted);
      expect(onChangeMock).not.toHaveBeenCalled();

      fireEvent.click(radioAvailable);
      expect(onChangeMock).toHaveBeenCalledWith('evt-available');
    });

    it('renders empty notice when no joinable events exist (all are BASE_ENDED)', () => {
      const endedEvents: AuctionEvent[] = [
        makeEvent('evt-past-1', 'BASE_ENDED'),
        makeEvent('evt-past-2', 'BASE_ENDED'),
      ];

      render(
        <EventPicker
          events={endedEvents}
          quota={[]}
          value=""
          onChange={() => undefined}
        />
      );

      expect(screen.getByRole('status')).toHaveTextContent(/Chưa có phiên chung nào còn nhận sản phẩm/);
      expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    });
  });

  describe('missing data', () => {
    it('order filtering survives orders with null titles, skus, and numbers without crashing', () => {
      const degradedOrders = [
        makeOrder({
          id: 'ord-null-fields',
          order_number: undefined as unknown as string,
          first_title: null as unknown as string,
          first_sku: undefined as unknown as string,
          status: 'AWAITING_PAYMENT' as OrderStatus,
          item_count: '1',
          total_amount: '100000',
          shipping_fee: '0',
          created_at: '2026-11-01T10:00:00Z',
          source: 'AUCTION',
          payment_review_status: 'NONE',
          buyer_id: 'b-1',
          seller_id: 's-1',
        }),
      ];

      expect(() => filterOrders(degradedOrders, 'all', 'test-query')).not.toThrow();
      expect(filterOrders(degradedOrders, 'all', 'test-query')).toHaveLength(0);
      expect(filterOrders(degradedOrders, 'all', '')).toHaveLength(1);
    });

    it('useAuctionEditor gracefully handles non-numeric query params and empty candidates', () => {
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(
        () =>
          useAuctionEditor({
            userId: 'seller-1',
            draft: undefined,
            candidates: [],
            initialProduct: 'non-existent-product',
            initialStartingPrice: 'non-numeric-price',
            initialIncrement: 'invalid-inc',
            events: [],
            quota: [],
          }),
        { wrapper }
      );

      // Falls back safely
      expect(result.current.productId).toBe('non-existent-product');
      expect(result.current.price).toBe('non-numeric-price');
      expect(result.current.inc).toBe('invalid-inc');
      expect(result.current.eventId).toBe('');
      expect(result.current.product).toBeUndefined();
    });

  });
});
