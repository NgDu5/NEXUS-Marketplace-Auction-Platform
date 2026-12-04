import type { LedgerEntryType, MoneyState, Withdrawal, WithdrawalStatus } from './types';

export const MIN_WITHDRAWAL = 1000n;
export const MAX_WITHDRAWAL = 100_000_000n;

export const BALANCE_HELP = {
  pending: 'Đơn đã thanh toán, còn chờ hoàn tất hoặc đến hạn giải ngân.',
  held: 'Có hồ sơ cần xử lý, hoàn tiền, đối soát hoặc quyết định giữ tiền.',
  available: 'Có thể rút ngay.',
  withdrawing: 'Đã đặt giữ cho yêu cầu rút chưa có kết quả cuối.',
  withdrawn: 'Đã rút thành công.',
} as const;

export const LEDGER_LABEL: Record<LedgerEntryType, string> = {
  ORDER_RELEASE: 'Đơn hoàn tất — cộng vào số dư khả dụng', WITHDRAW_HOLD: 'Yêu cầu rút — giữ tiền', WITHDRAW_SETTLE: 'Rút thành công', WITHDRAW_RELEASE: 'Rút thất bại — hoàn lại số dư',
};

export const WITHDRAWAL_LABEL: Record<WithdrawalStatus, string> = {
  PROCESSING: 'Đang xử lý', SUCCEEDED: 'Thành công', FAILED: 'Thất bại — đã hoàn lại số dư', UNKNOWN: 'Chưa rõ kết quả — tiền vẫn đang giữ',
};
export const WITHDRAWAL_HINT: Partial<Record<WithdrawalStatus, string>> = {
  PROCESSING: 'Yêu cầu đang được xử lý.',
  UNKNOWN: 'Chưa có xác nhận từ đối tác chi trả. Số tiền vẫn được giữ và yêu cầu sẽ không bị gửi lại; không cần tạo yêu cầu mới.',
  FAILED: 'Số tiền đã được hoàn lại vào số dư khả dụng một lần duy nhất.',
};
/** Keeps processing and unknown withdrawals open until the payout outcome is final. */
export const isOpenWithdrawal = (w: Pick<Withdrawal, 'status'>) => w.status === 'PROCESSING' || w.status === 'UNKNOWN';

export const MONEY_STATE_LABEL: Record<MoneyState, string> = { PENDING: 'Đang chờ', HELD: 'Đang giữ', RELEASED: 'Đã khả dụng' };

export const digitsOf = (v: string) => v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);

const big = (v: string): bigint => { try { return BigInt(v); } catch { return 0n; } };

export function amountProblem(amount: string, available: string): string | null {
  if (!amount) return null;
  const value = big(amount);
  if (value < MIN_WITHDRAWAL) return 'Số tiền rút tối thiểu là 1.000 ₫.';
  if (value > MAX_WITHDRAWAL) return 'Số tiền rút tối đa mỗi lần là 100.000.000 ₫.';
  if (value > big(available)) return 'Số tiền rút vượt quá số dư khả dụng.';
  return null;
}

const KEY = 'nexus.withdraw-key';
interface Stored { key: string; amount: string }
const read = (): Stored | null => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Stored | null; } catch { return null; } };
const write = (s: Stored | null) => { try { if (s) sessionStorage.setItem(KEY, JSON.stringify(s)); else sessionStorage.removeItem(KEY); } catch { /* storage unavailable: the server still reserves each key once */ } };

export function withdrawKey(amount: string): string {
  const stored = read();
  if (stored && stored.amount === amount) return stored.key;
  const key = 'withdraw:' + crypto.randomUUID();
  write({ key, amount });
  return key;
}
export const releaseWithdrawKey = () => write(null);

// ---- the sales report by month

/** The month ("2026-11") that the Vietnam calendar is in at this instant. */
export const currentMonth = (now = Date.now()): string => new Date(now + 7 * 3600_000).toISOString().slice(0, 7);

/** The month before (delta -1) or after (+1) a month. */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

/** The first and last day of a month, as the report asks for them ("2026-11-01", "2026-11-30"). */
export function monthRange(month: string): { from: string; to: string } {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` };
}

export const monthLabel = (month: string): string => { const [y, m] = month.split('-'); return `Tháng ${Number(m)}/${y}`; };

const dayCount = (from: string, to: string) => Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400_000);

/** What is wrong with a period to export, in words; null when it can be exported (from day to day, at most 366 days, both days given). */
export function exportProblem(from: string, to: string): string | null {
  if (!from || !to) return 'Chọn cả từ ngày và đến ngày.';
  if (from > to) return 'Từ ngày không được sau đến ngày.';
  if (dayCount(from, to) >= 366) return 'Kỳ xuất báo cáo tối đa 366 ngày.';
  return null;
}
