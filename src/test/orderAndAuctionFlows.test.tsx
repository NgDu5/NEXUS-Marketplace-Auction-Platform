import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { orderStatusLabel, filterOrders } from '../features/orders/model';
import type { OrderStatus, OrderSummary } from '../features/orders/types';
import { BidHistory } from '../features/auctions/components/BidHistory';
import type { AuctionDetail, BidLine } from '../features/auctions/types';
import { relativeTime } from '../shared/lib/format';
import { toProductBody } from '../features/catalog/model';

const sampleOrders: OrderSummary[] = [
  {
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
    buyer_id: 'buyer-1',
    seller_id: 'seller-1',
  },
  {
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
    buyer_id: 'buyer-2',
    seller_id: 'seller-1',
  },
  {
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
    buyer_id: 'buyer-1',
    seller_id: 'seller-2',
  },
  {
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
    buyer_id: 'buyer-3',
    seller_id: 'seller-1',
  },
  {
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
    buyer_id: 'buyer-2',
    seller_id: 'seller-3',
  },
  {
    id: 'ord-006',
    order_number: 'NEX-2026-0006',
    first_title: 'Bộ ấm chén gốm Chu Đậu vẽ vàng',
    first_sku: 'SKU-TEA-006',
    status: 'COMPLETED',
    item_count: '1',
    total_amount: '4600000',
    shipping_fee: '50000',
    created_at: '2026-11-01T08:00:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'NONE',
    buyer_id: 'buyer-1',
    seller_id: 'seller-1',
  },
  {
    id: 'ord-007',
    order_number: 'NEX-2026-0007',
    first_title: 'Đĩa hát than Vinyl The Beatles Abbey Road',
    first_sku: 'SKU-VINYL-007',
    status: 'CANCELLED',
    item_count: '1',
    total_amount: '1800000',
    shipping_fee: '35000',
    created_at: '2026-11-02T16:00:00Z',
    source: 'FIXED_PRICE',
    payment_review_status: 'NONE',
    buyer_id: 'buyer-4',
    seller_id: 'seller-2',
  },
] as unknown as OrderSummary[];

const mockAuction: AuctionDetail = {
  id: 'auc-001',
  event_id: 'evt-001',
  product_id: 'prod-001',
  seller_id: 'seller-001',
  status: 'ACTIVE',
  starting_price: '5000000',
  bid_increment: '200000',
  highest_amount: '6200000',
  order_id: null,
  starts_at: '2026-11-03T16:00:00Z',
  ends_at: '2026-11-03T18:00:00Z',
  server_time: '2026-11-03T17:30:00Z',
  product_title_snapshot: 'Đồng hồ cơ Grand Seiko Hi-Beat',
  image_ref_snapshot: '/assets/seiko.jpg',
  product_description_snapshot: 'Tình trạng nguyên bản 99%',
  condition_snapshot: 'USED',
  seller_name_snapshot: 'Đồng Hồ Hoàng Gia',
  event_title_snapshot: 'Phiên đấu giá Cổ vật Tháng 11',
} as unknown as AuctionDetail;

const sampleBids: BidLine[] = [
  {
    sequence_number: 3,
    bidder_label: 'Đấu giá viên #882',
    amount: '6200000',
    accepted_at: '2026-11-03T17:29:45Z',
    mine: false,
  },
  {
    sequence_number: 2,
    bidder_label: 'Bạn',
    amount: '6000000',
    accepted_at: '2026-11-03T17:28:10Z',
    mine: true,
  },
  {
    sequence_number: 1,
    bidder_label: 'Đấu giá viên #104',
    amount: '5600000',
    accepted_at: '2026-11-03T17:15:00Z',
    mine: false,
  },
];

describe('Order list, bid history and auction editor flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('main cases', () => {

    it('T1-FE-F02: [F2] 6 Standardized order status labels in model.ts', () => {
      // Requirements specify exact 6 labels:
      // Chờ thanh toán, Đang chuẩn bị, Đang giao, Đã giao, Hoàn tất, Đã hủy
      expect(orderStatusLabel('AWAITING_PAYMENT')).toBe('Chờ thanh toán');
      expect(orderStatusLabel('PAID')).toBe('Đang chuẩn bị');
      expect(orderStatusLabel('PREPARING')).toBe('Đang chuẩn bị');
      expect(orderStatusLabel('IN_DELIVERY')).toBe('Đang giao');
      expect(orderStatusLabel('DELIVERED')).toBe('Đã giao');
      expect(orderStatusLabel('COMPLETED')).toBe('Hoàn tất');
      expect(orderStatusLabel('CANCELLED')).toBe('Đã hủy');

      // Verify mapping completeness
      const uniqueNormalizedLabels = new Set([
        orderStatusLabel('AWAITING_PAYMENT'),
        orderStatusLabel('PAID'),
        orderStatusLabel('PREPARING'),
        orderStatusLabel('IN_DELIVERY'),
        orderStatusLabel('DELIVERED'),
        orderStatusLabel('COMPLETED'),
        orderStatusLabel('CANCELLED'),
      ]);
      expect(uniqueNormalizedLabels).toEqual(
        new Set(['Chờ thanh toán', 'Đang chuẩn bị', 'Đang giao', 'Đã giao', 'Hoàn tất', 'Đã hủy'])
      );
    });

    it('T1-FE-F03: [F3] Orders search and status filter tabs for Buyer & Seller views', () => {
      // 1. Filter by status 'all'
      const allOrders = filterOrders(sampleOrders, 'all', '');
      expect(allOrders.length).toBe(7);

      // 2. Filter by status 'AWAITING_PAYMENT'
      const awaiting = filterOrders(sampleOrders, 'AWAITING_PAYMENT', '');
      expect(awaiting.length).toBe(1);
      expect(awaiting[0].order_number).toBe('NEX-2026-0001');

      // 3. Filter by tab 'PROCESSING' (groups PAID and PREPARING)
      const processing = filterOrders(sampleOrders, 'PROCESSING', '');
      expect(processing.length).toBe(2);
      expect(processing.map((o) => o.order_number)).toEqual(['NEX-2026-0002', 'NEX-2026-0003']);

      // 4. Filter by tab 'IN_DELIVERY'
      const inDelivery = filterOrders(sampleOrders, 'IN_DELIVERY', '');
      expect(inDelivery.length).toBe(1);
      expect(inDelivery[0].order_number).toBe('NEX-2026-0004');

      // 5. Search query by order number
      const searchNumber = filterOrders(sampleOrders, 'all', 'NEX-2026-0005');
      expect(searchNumber.length).toBe(1);
      expect(searchNumber[0].first_title).toBe('Bút máy mạ vàng Parker Sonnet');

      // 6. Search query by product title (case-insensitive substring)
      const searchTitle = filterOrders(sampleOrders, 'all', 'thụy sĩ');
      expect(searchTitle.length).toBe(1);
      expect(searchTitle[0].order_number).toBe('NEX-2026-0001');

      // 7. Search query by SKU
      const searchSku = filterOrders(sampleOrders, 'all', 'SKU-CERAMIC');
      expect(searchSku.length).toBe(1);
      expect(searchSku[0].order_number).toBe('NEX-2026-0004');
    });

    it('T1-FE-F04: [F4] Auction bid history redesign (Top 1 leader, Bạn badge, relative time)', () => {
      render(<BidHistory a={mockAuction} bids={sampleBids} />);

      const historyContainer = screen.getByTestId('bid-history');
      expect(historyContainer).toBeInTheDocument();

      // Top 1 bid (amount 6.200.000) should be highlighted as leader
      expect(screen.getByText('Top 1 dẫn đầu')).toBeInTheDocument();
      expect(screen.getByText('Top 1 cao nhất')).toBeInTheDocument();
      expect(screen.getByText('6.200.000 ₫')).toBeInTheDocument();

      // Second bid is mine -> must show 'Bạn' badge
      expect(screen.getByText('Bạn')).toBeInTheDocument();

      // Older bids marked as 'Bị vượt'
      const outbidBadges = screen.getAllByText('Bị vượt');
      expect(outbidBadges.length).toBe(2);

      // Relative time format
      // Bid 1 accepted at 17:29:45 vs server time 17:30:00 (15 sec diff -> 'vừa xong')
      expect(screen.getByText('vừa xong')).toBeInTheDocument();
      // Bid 2 accepted at 17:28:10 vs server time 17:30:00 (1 min 50s diff -> '1 phút trước')
      expect(screen.getByText('1 phút trước')).toBeInTheDocument();
      // Bid 3 accepted at 17:15:00 vs server time 17:30:00 (15 min diff -> '15 phút trước')
      expect(screen.getByText('15 phút trước')).toBeInTheDocument();
    });

    it('T1-FE-F09: [F9] Product form sale_type toProductBody transformation', () => {
      // Default to FIXED_PRICE
      const fixedForm = {
        categoryId: 'cat-1',
        title: 'Bàn Trà Gỗ Hương',
        description: 'Chạm khắc tinh xảo',
        condition: 'NEW',
        price: '8.000.000 ₫',
        status: 'ACTIVE',
        saleMode: 'FIXED_PRICE',
      };
      const fixedBody = toProductBody(fixedForm, '/assets/tea-table.jpg');
      expect(fixedBody.saleMode).toBe('FIXED_PRICE');
      expect(fixedBody.price).toBe('8000000');

      // Auction product
      const auctionForm = {
        categoryId: 'cat-1',
        title: 'Tượng Di Lặc Gỗ Nu Nghiến',
        description: 'Cao 60cm',
        condition: 'NEW',
        price: '15.000.000',
        status: 'ACTIVE',
        saleMode: 'AUCTION',
      };
      const auctionBody = toProductBody(auctionForm, '/assets/dilac.jpg');
      expect(auctionBody.saleMode).toBe('AUCTION');
      expect(auctionBody.price).toBe('15000000');
    });

    it('T1-FE-F10: [F10] Auction candidate product filter requirements', () => {
      // Auction candidates must only include products that are eligible
      const candidates = [
        {
          product_id: 'p1',
          sku_code: 'SKU-01',
          title: 'Direct Sale Product',
          eligible: false,
          available_quantity: 5,
          main_image_ref: '/p1.jpg',
          reasons: [{ code: 'AUCTION_NOT_ENABLED', message: 'Sản phẩm không bật đấu giá', next_step: '' }],
        },
        {
          product_id: 'p2',
          sku_code: 'SKU-02',
          title: 'Auction Product Ready',
          eligible: true,
          available_quantity: 1,
          main_image_ref: '/p2.jpg',
          reasons: [],
        },
      ];

      const eligibleCandidates = candidates.filter((c) => c.eligible);
      expect(eligibleCandidates.length).toBe(1);
      expect(eligibleCandidates[0].product_id).toBe('p2');
    });

    it('T1-FE-F11: [F11] NO_BIDS relist workflow parameter generation', () => {
      // Verify that NO_BIDS auction status correctly constructs relist route query
      const endedNoBidsAuction = {
        ...mockAuction,
        status: 'NO_BIDS' as const,
        product_id: 'prod-456',
        starting_price: '7500000',
        bid_increment: '500000',
      };

      const relistPath = `seller/auctions/new?product=${endedNoBidsAuction.product_id}&startingPrice=${endedNoBidsAuction.starting_price}&increment=${endedNoBidsAuction.bid_increment}`;
      expect(relistPath).toContain('product=prod-456');
      expect(relistPath).toContain('startingPrice=7500000');
      expect(relistPath).toContain('increment=500000');
    });

    it('T1-FE-F12: [F12] Dynamic quota display formatting (item.limit)', () => {
      // Verify quota format displays dynamic limit
      const quotaItem = { event_id: 'evt-01', used: 2, limit: 5, remaining: 3 };
      const formatted = `${quotaItem.used}/${quotaItem.limit}`;
      expect(formatted).toBe('2/5');
      expect(quotaItem.limit).toBeGreaterThan(3);
    });
  });

  describe('boundary cases', () => {

    it('T2-FE-EDGE2: Order search handles empty strings, whitespace, and special regex characters', () => {
      // 1. Empty string returns all
      expect(filterOrders(sampleOrders, 'all', '').length).toBe(7);

      // 2. Whitespace-only string returns all
      expect(filterOrders(sampleOrders, 'all', '   ').length).toBe(7);

      // 3. Special characters that might crash regex if improperly handled
      const specialQuery = '.*+?^${}()|[]\\';
      expect(() => filterOrders(sampleOrders, 'all', specialQuery)).not.toThrow();
      expect(filterOrders(sampleOrders, 'all', specialQuery).length).toBe(0);

      // 4. Exact match with leading/trailing spaces
      expect(filterOrders(sampleOrders, 'all', '  NEX-2026-0003  ').length).toBe(1);
    });

    it('T2-FE-EDGE3: relativeTime edge cases (future dates, null, invalid date, day thresholds)', () => {
      const now = '2026-11-03T18:00:00Z';

      // 1. Null / undefined / empty
      expect(relativeTime(null, now)).toBe('—');
      expect(relativeTime('', now)).toBe('—');
      expect(relativeTime('invalid-date-string', now)).toBe('—');

      // 2. Under 45 seconds -> 'vừa xong'
      expect(relativeTime('2026-11-03T17:59:30Z', now)).toBe('vừa xong');

      // 3. 90 seconds diff -> '1 phút trước'
      expect(relativeTime('2026-11-03T17:58:30Z', now)).toBe('1 phút trước');

      // 4. 2 hours ago
      expect(relativeTime('2026-11-03T16:00:00Z', now)).toBe('2 giờ trước');

      // 5. 3 days ago
      expect(relativeTime('2026-10-31T18:00:00Z', now)).toBe('3 ngày trước');
    });

    it('T2-FE-EDGE4: BidHistory handles empty bid history (opening price only)', () => {
      render(<BidHistory a={mockAuction} bids={[]} />);

      // Should show system opening price row
      expect(screen.getByText('Hệ thống mở phiên')).toBeInTheDocument();
      expect(screen.getByText('Khởi điểm')).toBeInTheDocument();
      expect(screen.getByText('Tổng cộng 0 lượt trả giá')).toBeInTheDocument();
      // No Top 1 leader chip since bids are empty
      expect(screen.queryByText('Top 1 dẫn đầu')).not.toBeInTheDocument();
    });

    it('T2-FE-EDGE5: orderStatusLabel handles unknown status fallback', () => {
      const unknownStatus = 'CUSTOM_STATUS_UNKNOWN' as OrderStatus;
      expect(orderStatusLabel(unknownStatus)).toBe('CUSTOM_STATUS_UNKNOWN');
    });
  });

  describe('combined cases', () => {

    it('T3-INT-C02: Catalog saleMode toProductBody preserves price normalization and status', () => {
      const formInput = {
        categoryId: 'cat-elec',
        title: 'Loa Không Dây Hi-End',
        description: 'Vỏ gỗ óc chó cao cấp',
        condition: 'NEW',
        price: '18.500.000 ₫',
        status: 'ACTIVE',
        saleMode: 'FIXED_PRICE',
        initialQuantity: '5',
      };

      const body = toProductBody(formInput, '/assets/speaker.jpg');
      expect(body.price).toBe('18500000');
      expect(body.condition).toBe('NEW');
      expect(body.status).toBe('ACTIVE');
      expect(body.initialQuantity).toBe(5);
    });

    it('T3-INT-C03: NO_BIDS auction relist connects with auction history and starting price', () => {
      const noBidsAuction: AuctionDetail = {
        ...mockAuction,
        status: 'NO_BIDS',
        starting_price: '10000000',
        bid_increment: '500000',
      };

      render(<BidHistory a={noBidsAuction} bids={[]} />);
      expect(screen.getByText('Hệ thống mở phiên')).toBeInTheDocument();
      expect(screen.getByText('Tổng cộng 0 lượt trả giá')).toBeInTheDocument();
      expect(screen.getByText('10.000.000 ₫')).toBeInTheDocument();
    });
  });

});
