import type { Reputation, ReputationEntry, Suspension } from './types';

export const THRESHOLD = 3;
export const WINDOW_DAYS = 30;
export const BLOCK_DAYS = 7;
export const PENALTY = 10;

export type Tone = 'ok' | 'warn' | 'error';

export const pointsBelowMax = (r: { score: number; max_score: number }) => Math.max(0, r.max_score - r.score);

export const scoreTone = (score: number): Tone => (score >= 80 ? 'ok' : score >= 50 ? 'warn' : 'error');

export const activeSuspension = (r: Pick<Reputation, 'suspension'> | undefined): Suspension | null => (r?.suspension?.active ? r.suspension : null);

export function violationsInWindow(entries: readonly ReputationEntry[], serverTime: string): number {
  const to = Date.parse(serverTime);
  const from = to - WINDOW_DAYS * 24 * 3600 * 1000;
  const reversed = new Set(entries.filter((e) => e.entry_type === 'PENALTY_REVERSAL' && e.reverses_entry_id).map((e) => e.reverses_entry_id));
  return entries.filter((e) => e.entry_type === 'NO_PAYMENT_PENALTY' && !reversed.has(e.id) && Date.parse(e.created_at) > from && Date.parse(e.created_at) <= to).length;
}

export const isReversed = (entry: ReputationEntry, entries: readonly ReputationEntry[]) => entry.entry_type === 'NO_PAYMENT_PENALTY' && entries.some((e) => e.reverses_entry_id === entry.id);

export const RULE_TEXT = `Quá hạn thanh toán phiên thắng (đã đối soát, không còn khoản chờ/không rõ kết quả) bị trừ ${PENALTY} điểm. ${THRESHOLD} lần trong ${WINDOW_DAYS} ngày liên tiếp sẽ khóa đặt giá MỚI trong ${BLOCK_DAYS} ngày; vẫn thanh toán được các đơn cũ.`;

export type WinPaymentState = 'PAY' | 'RECONCILING' | 'OVERDUE';
export function winPaymentState(o: { status: string; payment_status: string | null; payment_review_status: string; payment_due_at: string }, now = Date.now()): WinPaymentState {
  if (o.status !== 'AWAITING_PAYMENT') return 'PAY';
  if (o.payment_review_status === 'REQUIRED' || o.payment_status === 'PENDING' || o.payment_status === 'UNKNOWN') return 'RECONCILING';
  return Date.parse(o.payment_due_at) <= now ? 'OVERDUE' : 'PAY';
}
