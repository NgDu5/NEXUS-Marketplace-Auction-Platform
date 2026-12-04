import type { AvailableCoupon } from './types';
import { vnd } from '../../shared/lib/format';

/** What a coupon gives, in words. */
export function couponValue(c: Pick<AvailableCoupon, 'kind' | 'percent_bps' | 'amount' | 'max_discount'>) {
  if (c.kind === 'PERCENT') return `Giảm ${(c.percent_bps ?? 0) / 100}%${c.max_discount ? `, tối đa ${vnd(c.max_discount)}` : ''}`;
  if (c.kind === 'AMOUNT') return `Giảm ${vnd(c.amount)}`;
  return c.max_discount ? `Giảm phí vận chuyển tối đa ${vnd(c.max_discount)}` : 'Miễn phí vận chuyển';
}
