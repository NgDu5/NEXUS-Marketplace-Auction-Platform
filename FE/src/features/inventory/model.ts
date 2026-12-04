import type { Movement, Reservation, Stock } from './types';

export const stockTotals = (list: readonly Stock[]) => {
  const onHand = list.reduce((x, p) => x + p.on_hand_quantity, 0);
  const reserved = list.reduce((x, p) => x + p.reserved_quantity, 0);
  return { onHand, reserved, available: onHand - reserved };
};

export const share = (total: number, value: number) => (total ? Math.round((value / total) * 100) : 0);

export const liveHolds = (holds: readonly Reservation[]) => holds.filter((h) => h.status === 'HELD' || h.status === 'CONFIRMED');

export type AdjustMode = 'down' | 'up';

export function previewAdjustment(p: Stock | undefined, mode: AdjustMode, qty: number) {
  const O = p?.on_hand_quantity ?? 0, R = p?.reserved_quantity ?? 0;
  const delta = mode === 'up' ? qty : -qty;
  const O2 = O + delta, A2 = O2 - R;
  return { O, R, delta, O2, A2, blocked: O2 < R };
}

export function ledgerBalance(movements: readonly Movement[], p: Stock | undefined) {
  const sumHand = movements.reduce((x, m) => x + m.delta_on_hand, 0), sumRes = movements.reduce((x, m) => x + m.delta_reserved, 0);
  const balanced = movements.length < 100 ? sumHand === (p?.on_hand_quantity ?? 0) && sumRes === (p?.reserved_quantity ?? 0) : null;
  return { sumHand, sumRes, balanced };
}

export const HOLD_LABEL: Record<Reservation['status'], string> = { HELD: 'Đang giữ', CONFIRMED: 'Đã xác nhận', SHIPPED: 'Đã xuất bàn giao', RELEASED: 'Đã nhả' };

export const padCount = (v: number) => String(v).padStart(2, '0');

export const sortByReserved = (list: readonly Stock[]) => [...list].sort((a, b) => b.reserved_quantity - a.reserved_quantity || b.on_hand_quantity - a.on_hand_quantity);
