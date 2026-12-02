import { describe, it, expect } from 'vitest';
import { ApiError } from '../shared/api/client';
import { nextMinimum, discovery, sellerGroups, bidAccess, defaultEventId, slotsLeft, joinableEvents, otherLiveAuctions } from './auctions/model';
import type { AuctionEvent, EventQuota } from './auctions/types';
import { sortProducts, canQuickBuy, relatedProducts, toProductBody } from './catalog/model';
import { isQuoteRejection, quoteSignature, shortLines } from './checkout/model';
import { nextCarrierEvents, journeyIndex } from './fulfillment/model';
import { previewAdjustment, ledgerBalance, stockTotals, share } from './inventory/model';
import { filterOrders, orderTotals, holdPhase, derivedSteps, orderStatusLabel, ORDER_STATUS_LABELS, ORDER_FILTERS } from './orders/model';
import { groupExceptions, kindOf } from './operations/model';
import { passwordScore, sessionState } from './identity/model';
import type { Auction, SellerAuction } from './auctions/types';
import type { Product } from './catalog/types';
import type { CartLine } from './checkout/types';
import type { Movement, Stock } from './inventory/types';
import type { OrderSummary } from './orders/types';
import type { ExceptionRow } from './operations/types';

const product = (o: Partial<Product>) => ({ id: 'p', seller_id: 's', price_amount: '1000', available_quantity: 1, ...o }) as Product;
const stock = (o: Partial<Stock>) => ({ id: 'p', on_hand_quantity: 5, reserved_quantity: 2, available_quantity: 3, sku_code: 'SKU', ...o }) as Stock;
const order = (o: Partial<OrderSummary>) => ({ id: 'o', order_number: 'N1', status: 'PAID', payment_review_status: 'NONE', total_amount: '1030000', shipping_fee: '30000', first_title: 'Bình', first_sku: 'SKU-1', ...o }) as OrderSummary;

describe('catalog model', () => {
  it('sorts by exact price inside the page and leaves "newest" untouched', () => {
    const list = [product({ id: 'a', price_amount: '9007199254740993' }), product({ id: 'b', price_amount: '9007199254740992' })];
    expect(sortProducts(list, 'price_asc').map((p) => p.id)).toEqual(['b', 'a']);
    expect(sortProducts(list, 'price_desc').map((p) => p.id)).toEqual(['a', 'b']);
    expect(sortProducts(list, 'newest').map((p) => p.id)).toEqual(['a', 'b']);
  });
  it('quick-buy needs permission/ownership and stock', () => {
    expect(canQuickBuy(true, 1)).toBe(true);
    expect(canQuickBuy(true, 0)).toBe(false);
    expect(canQuickBuy(false, 5)).toBe(false);
  });
  it('related products are the seller\'s other products', () => {
    const p = product({ id: 'x', seller_id: 's1' });
    expect(relatedProducts([p, product({ id: 'y', seller_id: 's1' }), product({ id: 'z', seller_id: 's2' })], p).map((r) => r.id)).toEqual(['y']);
  });
  it('editor body keeps digits of the price and sends version only on update', () => {
    const form = { categoryId: 'c', sku: 'S', title: 'T', description: 'D', condition: 'NEW', price: '1.250.000', status: 'ACTIVE' };
    expect(toProductBody(form, '/a.webp')).toMatchObject({ price: '1250000', image: '/a.webp' });
    expect('version' in toProductBody(form, '/a.webp')).toBe(false);
    expect(toProductBody(form, '/a.webp', product({ version: 4 }))).toMatchObject({ version: 4 });
  });
});

describe('checkout model', () => {
  it('flags lines the server would refuse', () => {
    const lines = [{ quantity: 2, available_quantity: 1, status: 'ACTIVE' }, { quantity: 1, available_quantity: 3, status: 'INACTIVE' }, { quantity: 1, available_quantity: 3, status: 'ACTIVE' }] as CartLine[];
    expect(shortLines(lines)).toHaveLength(2);
  });
  it('a quote is bound to its lines and address', () => {
    const r = 'addr-1';
    expect(quoteSignature([{ productId: 'p', quantity: 1 }], r)).toBe(quoteSignature([{ productId: 'p', quantity: 1 }], 'addr-1'));
    expect(quoteSignature([{ productId: 'p', quantity: 1 }], 'addr-2')).not.toBe(quoteSignature([{ productId: 'p', quantity: 1 }], r));
    expect(quoteSignature([{ productId: 'p', quantity: 2 }], r)).not.toBe(quoteSignature([{ productId: 'p', quantity: 1 }], r));
  });
  it('only stock/expiry/price/pickup refusals void the quote', () => {
    for (const code of ['OUT_OF_STOCK', 'QUOTE_EXPIRED', 'PICKUP_QUOTE_CHANGED', 'PRODUCT_UNAVAILABLE']) expect(isQuoteRejection(new ApiError(409, code, ''))).toBe(true);
    expect(isQuoteRejection(new ApiError(409, 'IDEMPOTENCY_CONFLICT', ''))).toBe(false);
    expect(isQuoteRejection(new ApiError(0, 'NETWORK_UNKNOWN', ''))).toBe(false);
    expect(isQuoteRejection(new Error('x'))).toBe(false);
  });
});

describe('inventory model', () => {
  it('previews the O\' ≥ R invariant before the server enforces it', () => {
    expect(previewAdjustment(stock({}), 'down', 3)).toMatchObject({ O2: 2, A2: 0, blocked: false });
    expect(previewAdjustment(stock({}), 'down', 4)).toMatchObject({ O2: 1, A2: -1, blocked: true });
    expect(previewAdjustment(stock({}), 'up', 4)).toMatchObject({ delta: 4, O2: 9, blocked: false });
  });
  it('recomputes the balance from ledger entries only when the whole ledger is shown', () => {
    const entries = [{ delta_on_hand: 5, delta_reserved: 0 }, { delta_on_hand: 0, delta_reserved: 2 }] as Movement[];
    expect(ledgerBalance(entries, stock({}))).toEqual({ sumHand: 5, sumRes: 2, balanced: true });
    expect(ledgerBalance(entries, stock({ on_hand_quantity: 6 })).balanced).toBe(false);
    expect(ledgerBalance(Array.from({ length: 100 }, () => entries[0]), stock({})).balanced).toBeNull();
  });
  it('totals and shares', () => {
    expect(stockTotals([stock({}), stock({ on_hand_quantity: 1, reserved_quantity: 0 })])).toEqual({ onHand: 6, reserved: 2, available: 4 });
    expect(share(0, 3)).toBe(0);
    expect(share(8, 2)).toBe(25);
  });
});

describe('orders model', () => {
  it('filters by tab and search; REVIEW looks at the reconciliation flag', () => {
    const all = [order({ id: '1', status: 'PAID' }), order({ id: '2', status: 'AWAITING_PAYMENT', first_title: 'Đĩa sơn mài' }), order({ id: '3', status: 'CANCELLED', payment_review_status: 'REQUIRED' })];
    expect(filterOrders(all, 'PROCESSING', '').map((o) => o.id)).toEqual(['1']);
    expect(filterOrders(all, 'all', 'sơn mài').map((o) => o.id)).toEqual(['2']);
    expect(filterOrders(all, 'REVIEW', '').map((o) => o.id)).toEqual(['3']);
  });
  it('standardizes 6 order status labels and preserves PROCESSING filter tab', () => {
    expect(ORDER_STATUS_LABELS.AWAITING_PAYMENT).toBe('Chờ thanh toán');
    expect(orderStatusLabel('AWAITING_PAYMENT')).toBe('Chờ thanh toán');
    expect(orderStatusLabel('PAID')).toBe('Đang chuẩn bị');
    expect(orderStatusLabel('PREPARING')).toBe('Đang chuẩn bị');
    expect(orderStatusLabel('IN_DELIVERY')).toBe('Đang giao');
    expect(orderStatusLabel('DELIVERED')).toBe('Đã giao');
    expect(orderStatusLabel('COMPLETED')).toBe('Hoàn tất');
    expect(orderStatusLabel('CANCELLED')).toBe('Đã hủy');
    expect(orderStatusLabel('REFUNDED')).toBe('Đã hoàn tiền');

    const procFilter = ORDER_FILTERS.find((f) => f[0] === 'PROCESSING');
    expect(procFilter).toBeDefined();
    expect(procFilter?.[1]).toBe('Đang chuẩn bị');
    expect(procFilter?.[2]).toEqual(['PAID', 'PREPARING']);

    const deliveryFilter = ORDER_FILTERS.find((f) => f[0] === 'IN_DELIVERY');
    expect(deliveryFilter?.[1]).toBe('Đang giao');

    const deliveredFilter = ORDER_FILTERS.find((f) => f[0] === 'DELIVERED');
    expect(deliveredFilter?.[1]).toBe('Đã giao');
  });
  it('searches orders by order number, title, and sku case-insensitively with trim', () => {
    const list = [
      order({ id: '10', order_number: 'ORD-9988', first_title: 'Tượng đồng', first_sku: 'SKU-BRONZE' }),
      order({ id: '20', order_number: 'ORD-7766', first_title: 'Bình hoa sen', first_sku: 'SKU-LOTUS' }),
    ];
    expect(filterOrders(list, 'all', '9988').map((o) => o.id)).toEqual(['10']);
    expect(filterOrders(list, 'all', 'ORD-7766').map((o) => o.id)).toEqual(['20']);
    expect(filterOrders(list, 'all', '  tượng đồng  ').map((o) => o.id)).toEqual(['10']);
    expect(filterOrders(list, 'all', 'lotus').map((o) => o.id)).toEqual(['20']);
    expect(filterOrders(list, 'all', 'bronze').map((o) => o.id)).toEqual(['10']);
  });
  it('header totals exclude cancelled orders and use exact money', () => {
    const t = orderTotals([order({ total_amount: '9007199254740993' }), order({ status: 'CANCELLED', total_amount: '5' }), order({ status: 'AWAITING_PAYMENT', total_amount: '7' })]);
    expect(t).toEqual({ totalValue: 9007199254741000n, awaiting: 1, review: 0 });
  });
  it('hold phase follows the order lifecycle; timeline hides "cancelled" until it happened', () => {
    expect(holdPhase('AWAITING_PAYMENT')).toBe('HELD');
    expect(holdPhase('IN_DELIVERY')).toBe('SHIPPED');
    expect(holdPhase('CANCELLED')).toBe('RELEASED');
    const steps = derivedSteps({ created_at: 'a', paid_at: null, completed_at: null, cancelled_at: null }, null);
    expect(steps.map(([l]) => l)).not.toContain('Đã hủy');
    expect(steps).toHaveLength(5);
  });
});

describe('fulfillment model', () => {
  it('only legal carrier events follow the current status', () => {
    expect(nextCarrierEvents({ request_status: 'UNKNOWN', delivery_status: 'AWAITING_HANDOFF' })).toEqual([]);
    expect(nextCarrierEvents({ request_status: 'SUCCEEDED', delivery_status: 'AWAITING_HANDOFF' })).toEqual(['HANDED_OVER', 'DELIVERED']);
    expect(nextCarrierEvents({ request_status: 'SUCCEEDED', delivery_status: 'IN_TRANSIT' })).toEqual(['DELIVERED', 'DELIVERY_FAILED']);
    expect(nextCarrierEvents({ request_status: 'SUCCEEDED', delivery_status: 'DELIVERED' })).toEqual([]);
    expect(journeyIndex({ delivery_status: 'DELIVERY_FAILED' })).toBe(2);
  });
});

describe('auctions model', () => {
  const a = (o: Partial<Auction>) => ({ id: 'a', status: 'ACTIVE', starting_price: '1000', bid_increment: '100', highest_amount: null, ends_at: '2030-01-01T00:00:00Z', ...o }) as Auction;
  it('minimum bid is the starting price, then leader + increment', () => {
    expect(nextMinimum(a({}))).toBe(1000n);
    expect(nextMinimum(a({ highest_amount: '1500' }))).toBe(1600n);
  });
  it('discovery features the hottest live auction (most bids, tie-broken by soonest end)', () => {
    const dTie = discovery([a({ id: '1', bid_count: '2', ends_at: '2030-02-01T00:00:00Z' }), a({ id: '2', bid_count: '2', ends_at: '2030-01-01T00:00:00Z' }), a({ id: '3', status: 'SCHEDULED' }), a({ id: '4', status: 'WON' })], 'all');
    expect(dTie.featured.id).toBe('2');
    expect(dTie.grid.map((x) => x.id)).toEqual(['1', '3', '4']);
    const dHot = discovery([a({ id: 'soon', bid_count: '1', ends_at: '2030-01-01T00:00:00Z' }), a({ id: 'hot', bid_count: '5', ends_at: '2030-02-01T00:00:00Z' })], 'all');
    expect(dHot.featured.id).toBe('hot');
    expect(dHot.grid.map((x) => x.id)).toEqual(['soon']);
    expect(discovery([a({ id: '3', status: 'SCHEDULED' })], 'all').featured.id).toBe('3');
  });
  it('sellers cannot bid on their own auction and need AUCTION.BID', () => {
    const detail = { status: 'ACTIVE', seller_id: 'me' } as never;
    expect(bidAccess(detail, { id: 'me' }, () => true).canBid).toBe(false);
    expect(bidAccess(detail, { id: 'other' }, () => true).canBid).toBe(true);
    expect(bidAccess(detail, { id: 'other' }, () => false).canBid).toBe(false);
    expect(bidAccess(detail, undefined, () => true).canBid).toBe(false);
  });
  it('otherLiveAuctions filters only ACTIVE lots excluding the current auction, sorted soonest first', () => {
    const list = [
      a({ id: 'current', status: 'ACTIVE', ends_at: '2030-01-01T00:00:00Z' }),
      a({ id: 'later', status: 'ACTIVE', ends_at: '2030-01-03T00:00:00Z' }),
      a({ id: 'soonest', status: 'ACTIVE', ends_at: '2030-01-02T00:00:00Z' }),
      a({ id: 'scheduled', status: 'SCHEDULED', ends_at: '2030-01-01T12:00:00Z' }),
      a({ id: 'ended', status: 'WON', ends_at: '2030-01-01T06:00:00Z' }),
    ];
    expect(otherLiveAuctions(list, 'current').map((x) => x.id)).toEqual(['soonest', 'later']);
    expect(otherLiveAuctions(list, 'current', 1).map((x) => x.id)).toEqual(['soonest']);
  });
  it('seller desk groups cancelled auctions with the ended ones', () => {
    const g = sellerGroups([a({ status: 'DRAFT' }), a({ status: 'CANCELLED' }), a({ status: 'WON' })] as SellerAuction[]);
    expect(g.drafts).toHaveLength(1);
    expect(g.ended).toHaveLength(2);
    expect(g.won).toBe(1);
  });
  describe('shared events and the 3-lot quota', () => {
    const ev = (id: string, phase: AuctionEvent['phase']) => ({ id, slot_key: id, kind: 'WEDNESDAY', starts_at: '2026-10-28T17:00:00Z', base_ends_at: '2026-10-29T17:00:00Z', phase, lot_count: 0, running_lots: 0, server_time: '2026-10-28T17:00:01Z' }) as AuctionEvent;
    const q = (event_id: string, used: number): EventQuota => ({ event_id, limit: 3, used, remaining: 3 - used });
    it('treats an event without a quota row as having all 3 slots and skips events whose base window ended', () => {
      expect(slotsLeft([], 'e1')).toBe(3);
      expect(slotsLeft([q('e1', 2)], 'e1')).toBe(1);
      expect(joinableEvents([ev('past', 'BASE_ENDED'), ev('now', 'RUNNING'), ev('next', 'UPCOMING')]).map((e) => e.id)).toEqual(['now', 'next']);
    });
    it('defaults to the first joinable event that still has a slot (Wednesday and Friday count separately)', () => {
      const events = [ev('past', 'BASE_ENDED'), ev('wed', 'RUNNING'), ev('fri', 'UPCOMING')];
      expect(defaultEventId(events, [q('wed', 3)])).toBe('fri');
      expect(defaultEventId(events, [q('wed', 2)])).toBe('wed');
      expect(defaultEventId(events, [q('wed', 3), q('fri', 3)])).toBe('');
    });
  });
});

describe('operations model', () => {
  const e = (o: Partial<ExceptionRow>) => ({ id: 'o1', payment_status: null, payment_review_status: 'NONE', request_status: null, delivery_status: null, ...o }) as ExceptionRow;
  it('classifies exception lanes and keeps one row per order (preferring UNKNOWN payment)', () => {
    expect(kindOf(e({ payment_status: 'UNKNOWN', request_status: 'FAILED', delivery_status: 'DELIVERY_FAILED', payment_review_status: 'REQUIRED' }))).toEqual(['payment', 'review', 'label', 'delivery']);
    expect(kindOf(e({}))).toEqual([]);
    const rows = groupExceptions([e({ payment_status: 'UNKNOWN', payment_id: 'p1' }), e({ payment_status: 'FAILED', payment_id: 'p2' })]);
    expect(rows).toHaveLength(1);
    expect(rows[0].payment_id).toBe('p1');
  });
});

describe('identity model', () => {
  it('scores password strength from length, case, digits and symbols', () => {
    expect(passwordScore('short')).toBe(0);
    expect(passwordScore('abcdefghijkl')).toBe(1);
    expect(passwordScore('Abcdefghijkl1!xyz')).toBe(4);
  });
  it('labels sessions from server timestamps', () => {
    const base = { id: 's1', issued_at: '', last_seen_at: new Date().toISOString(), expires_at: new Date(Date.now() + 3600_000).toISOString(), revoked_at: null };
    expect(sessionState(base, 's1')).toBe('CURRENT');
    expect(sessionState(base, 'other')).toBe('ACTIVE');
    expect(sessionState({ ...base, revoked_at: 'x' }, 's1')).toBe('REVOKED');
    expect(sessionState({ ...base, expires_at: new Date(Date.now() - 1).toISOString() }, 's1')).toBe('EXPIRED');
    expect(sessionState({ ...base, last_seen_at: new Date(Date.now() - 31 * 60_000).toISOString() }, 's1')).toBe('EXPIRED');
  });
});
