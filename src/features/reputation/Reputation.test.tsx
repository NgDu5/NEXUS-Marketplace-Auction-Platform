import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Reputation, ReputationEntry, Suspension } from './types';
import { EntryList } from './components/EntryList';
import { ScoreCard } from './components/ScoreCard';
import { SuspensionNotice } from './components/SuspensionNotice';
import { activeSuspension, isReversed, scoreTone, violationsInWindow, winPaymentState } from './model';

const NOW = '2026-10-23T10:00:00Z';
const penalty = (id: string, daysAgo: number, extra: Partial<ReputationEntry> = {}): ReputationEntry => ({
  id, entry_type: 'NO_PAYMENT_PENALTY', order_id: 'o-' + id, reverses_entry_id: null, points: -10, score_before: 100, score_after: 90, reason: null, actor_id: null,
  created_at: new Date(Date.parse(NOW) - daysAgo * 86400000).toISOString(), ...extra,
});
const reversal = (id: string, of: string): ReputationEntry => ({ ...penalty(id, 0), entry_type: 'PENALTY_REVERSAL', reverses_entry_id: of, order_id: null, points: 10, score_before: 90, score_after: 100, reason: 'Đối soát lại' });
const rep = (entries: ReputationEntry[], extra: Partial<Reputation> = {}): Reputation => ({ user_id: 'u', score: 90, max_score: 100, penalty_points: 10, entries, suspension: null, suspensions: [], server_time: NOW, ...extra });
const block: Suspension = { id: 's', starts_at: '2026-10-23T09:00:00Z', blocked_until: '2026-10-30T09:00:00Z', reason: null, lifted_at: null, lift_reason: null, active: true };

describe('buyer reputation', () => {
  it('shows 90 / 100 after the first violation and 1 / 3 in the rolling window', () => {
    render(<ScoreCard r={rep([penalty('a', 1)])} />);
    expect(screen.getByTestId('reputation-score')).toHaveTextContent('90');
    expect(screen.getByTestId('reputation-violations')).toHaveTextContent('1 / 3');
  });

  it('the "points lost" line is the gap to the maximum, never the per-violation cost: 3 violations -> 70, after one reversal -> 80', () => {
    const three = [penalty('a', 1), penalty('b', 5), penalty('c', 10)];
    const { unmount } = render(<ScoreCard r={rep(three, { score: 70, penalty_points: 10 })} />);
    expect(screen.getByTestId('reputation-score')).toHaveTextContent('70');
    expect(screen.getByTestId('reputation-violations')).toHaveTextContent('3 / 3');
    expect(screen.getByTestId('reputation-lost')).toHaveTextContent('thấp hơn mức tối đa 30 điểm');
    expect(screen.getByTestId('reputation-lost')).toHaveTextContent('Mỗi đơn quá hạn bị trừ 10 điểm');
    expect(screen.queryByText(/Đã bị trừ tổng cộng/)).not.toBeInTheDocument();
    unmount();
    const reversed = [...three, reversal('r', 'c')];
    render(<ScoreCard r={rep(reversed, { score: 80, penalty_points: 10 })} />);
    expect(screen.getByTestId('reputation-score')).toHaveTextContent('80');
    expect(screen.getByTestId('reputation-violations')).toHaveTextContent('2 / 3');
    expect(screen.getByTestId('reputation-lost')).toHaveTextContent('thấp hơn mức tối đa 20 điểm');
  });

  it('shows no "points lost" line for a clean account and clamps at 0 points', () => {
    const { unmount } = render(<ScoreCard r={rep([], { score: 100, penalty_points: 10 })} />);
    expect(screen.queryByTestId('reputation-lost')).not.toBeInTheDocument();
    unmount();
    render(<ScoreCard r={rep([], { score: 0, penalty_points: 10 })} />);
    expect(screen.getByTestId('reputation-lost')).toHaveTextContent('thấp hơn mức tối đa 100 điểm');
  });

  it('counts the third valid violation, ignores old and reversed ones', () => {
    const entries = [penalty('a', 1), penalty('b', 5), penalty('c', 10), penalty('old', 31), penalty('rev', 2), reversal('r', 'rev')];
    expect(violationsInWindow(entries, NOW)).toBe(3);
    expect(violationsInWindow([penalty('a', 1), penalty('rev', 2), reversal('r', 'rev')], NOW)).toBe(1);
    expect(isReversed(entries[4], entries)).toBe(true);
    expect(isReversed(entries[0], entries)).toBe(false);
  });

  it('lists penalties and reversals, marks the reversed penalty and keeps a clean account positive', () => {
    const entries = [reversal('r', 'rev'), penalty('rev', 2)];
    render(<EntryList r={rep(entries, { score: 100, penalty_points: 0 })} />);
    expect(screen.getByText('Đã được đảo')).toBeInTheDocument();
    expect(screen.getByText('+10 điểm')).toBeInTheDocument();
    expect(screen.getByText('-10 điểm')).toBeInTheDocument();
    expect(screen.getByText('90 → 100')).toBeInTheDocument();
  });

  it('says there are no violations for a clean account', () => {
    render(<EntryList r={rep([], { score: 100, penalty_points: 0 })} />);
    expect(screen.getByText(/Chưa có vi phạm nào/)).toBeInTheDocument();
  });

  it('uses only the server flag for a block, tells when it ends and keeps the way to pay', () => {
    expect(activeSuspension(rep([], { suspension: block }))).toEqual(block);
    expect(activeSuspension(rep([], { suspension: { ...block, active: false } }))).toBeNull();
    render(<SuspensionNotice s={block} serverTime={NOW} />);
    const notice = screen.getByTestId('suspension-notice');
    expect(notice).toHaveTextContent('Khóa 7 ngày');
    expect(notice).toHaveTextContent('thanh toán các đơn thắng cũ');
    expect(screen.getByText('Thanh toán đơn thắng')).toBeInTheDocument();
  });

  it('bands the score for display only', () => {
    expect([100, 80, 79, 50, 49, 0].map(scoreTone)).toEqual(['ok', 'ok', 'warn', 'warn', 'error', 'error']);
  });

  it('never calls a pending, unknown or under-review payment overdue; it is being reconciled', () => {
    const past = '2026-10-23T09:00:00Z';
    const now = Date.parse(NOW);
    const base = { status: 'AWAITING_PAYMENT', payment_status: null, payment_review_status: 'NONE', payment_due_at: past };
    expect(winPaymentState(base, now)).toBe('OVERDUE');
    expect(winPaymentState({ ...base, payment_status: 'PENDING' }, now)).toBe('RECONCILING');
    expect(winPaymentState({ ...base, payment_status: 'UNKNOWN' }, now)).toBe('RECONCILING');
    expect(winPaymentState({ ...base, payment_review_status: 'REQUIRED' }, now)).toBe('RECONCILING');
    expect(winPaymentState({ ...base, payment_due_at: '2026-10-23T11:00:00Z' }, now)).toBe('PAY');
    expect(winPaymentState({ ...base, status: 'PAID' }, now)).toBe('PAY');
  });
});
