import { describe, expect, it } from 'vitest';
import { fulfillmentQueues } from './model';
import type { OrderSummary } from '../orders/types';

const order = (id: string, status: string, paid_at: string): OrderSummary => ({ id, status, paid_at, created_at: paid_at, payment_review_status: 'NONE' } as unknown as OrderSummary);

describe('packing queue', () => {
  it('keeps the oldest payment first inside each stage, so packing an order moves it between the two sections instead of to the bottom of one list', () => {
    const orders = [order('c', 'PAID', '2026-11-06T10:03:00Z'), order('a', 'PAID', '2026-11-06T10:01:00Z'), order('b', 'PREPARING', '2026-11-06T10:02:00Z'), order('z', 'PREPARING', '2026-11-06T10:00:00Z')];
    const q = fulfillmentQueues(orders);
    expect(q.paid.map((o) => o.id)).toEqual(['a', 'c']);
    expect(q.preparing.map((o) => o.id)).toEqual(['z', 'b']);
    const packed = fulfillmentQueues(orders.map((o) => (o.id === 'a' ? { ...o, status: 'PREPARING' } : o)) as OrderSummary[]);
    expect(packed.paid.map((o) => o.id)).toEqual(['c']);
    expect(packed.preparing.map((o) => o.id)).toEqual(['z', 'a', 'b']);
  });
});
