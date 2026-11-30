import type { LedgerSource, Topup, TopupStatus, Withdrawal, WithdrawalStatus } from './api';

export const SOURCE_LABEL: Record<LedgerSource, string> = { TOPUP: 'Nạp ví', ORDER_PAYMENT: 'Thanh toán đơn', REFUND: 'Hoàn tiền về ví', WITHDRAWAL: 'Rút tiền về ngân hàng', WITHDRAWAL_RETURN: 'Hoàn lại tiền rút không thành' };
export const SOURCE_FILTERS: [string, string][] = [['', 'Tất cả'], ['TOPUP', 'Nạp ví'], ['ORDER_PAYMENT', 'Thanh toán đơn'], ['REFUND', 'Hoàn tiền'], ['WITHDRAWAL', 'Rút tiền']];

export const WITHDRAWAL_LABEL: Record<WithdrawalStatus, string> = { PROCESSING: 'Ngân hàng đang xử lý', UNKNOWN: 'Chưa rõ kết quả', SUCCEEDED: 'Đã chuyển', FAILED: 'Không thành công' };
export function withdrawalHelp(w: Pick<Withdrawal, 'status' | 'failure_code' | 'note'>): string {
  if (w.status === 'SUCCEEDED') return 'Ngân hàng đã xác nhận chuyển khoản. Đây là mô phỏng: không có tiền thật chuyển đi.';
  if (w.status === 'FAILED') return 'Ngân hàng từ chối' + (w.note ? ': ' + w.note.replace(/^Ngân hàng từ chối:\s*/, '') : '') + '. Số tiền đã được hoàn lại vào ví.';
  if (w.status === 'UNKNOWN') return 'Ngân hàng chưa trả lời kết quả cuối. Tiền vẫn được giữ, chưa mất và chưa hoàn; hệ thống tự hỏi lại ngân hàng cho tới khi có kết quả.';
  return 'Tiền đã được trừ khỏi số dư và đang chờ ngân hàng xác nhận (vài giây).';
}

const WKEY = 'nexus.withdraw-key';
interface WStored { key: string; account: string; amount: string }
const wread = (): WStored | null => { try { return JSON.parse(sessionStorage.getItem(WKEY) ?? 'null') as WStored | null; } catch { return null; } };
const wwrite = (s: WStored | null) => { try { if (s) sessionStorage.setItem(WKEY, JSON.stringify(s)); else sessionStorage.removeItem(WKEY); } catch { /* storage unavailable: a retry then makes a new key, and the server still holds the balance and the daily limit */ } };
/** The same account and amount keep the same key until the withdrawal is accepted, so a double click or a retry after a lost answer is the same withdrawal. */
export function withdrawKey(account: string, amount: string): string {
  const stored = wread();
  if (stored && stored.account === account && stored.amount === amount) return stored.key;
  const key = 'withdraw:' + crypto.randomUUID();
  wwrite({ key, account, amount });
  return key;
}
export const releaseWithdrawKey = () => wwrite(null);

type Mode = Pick<Topup, 'provider_mode'>['provider_mode'];
export function topupLabel(status: TopupStatus, mode: Mode, walletMode: Mode = 'SANDBOX'): string {
  if (status !== 'PENDING') return TOPUP_LABEL[status];
  if (mode === 'SANDBOX') return 'Đang chờ cổng VNPAY';
  return walletMode === 'SIMULATED' ? 'Chờ xác nhận mô phỏng' : 'Giao dịch cũ';
}
const TOPUP_LABEL: Record<TopupStatus, string> = { PENDING: 'Đang chờ', UNKNOWN: 'Chưa rõ kết quả', SUCCEEDED: 'Đã cộng vào ví', FAILED: 'Không thành công' };
export function topupHelp(t: Pick<Topup, 'status' | 'provider_mode' | 'resumable'>, walletMode: Mode = 'SANDBOX'): string {
  if (t.status === 'SUCCEEDED') return 'Số tiền đã được cộng vào ví đúng một lần.';
  if (t.status === 'FAILED') return 'Giao dịch bị hủy hoặc thất bại; số dư không thay đổi. Bạn có thể nạp lại.';
  if (t.provider_mode === 'SIMULATED') {
    if (walletMode === 'SANDBOX') return 'Giao dịch cũ, không còn cách xác nhận. Số dư không đổi. Bạn có thể tạo lần nạp mới qua VNPAY.';
    return t.status === 'PENDING' ? 'Số dư demo chỉ tăng sau khi lần nạp thử được xác nhận.' : 'Chưa có kết quả xác nhận lần nạp thử. Số dư demo chưa thay đổi.';
  }
  if (t.status === 'UNKNOWN') return 'Chưa nhận được kết quả chắc chắn từ VNPAY. Số dư chưa được cộng; hệ thống sẽ tự truy vấn lại cùng mã giao dịch (không mở lại cổng để tránh trả hai lần).';
  return t.resumable
    ? 'Số dư chưa thay đổi. Bạn có thể quay lại cổng VNPAY để hoàn tất đúng lần nạp này; kết quả chỉ được tính khi VNPAY xác nhận.'
    : 'Phiên ở cổng VNPAY đã hết hạn. Nếu bạn đã trả tiền, hệ thống đang đối soát và sẽ cộng ví khi VNPAY xác nhận; nếu chưa, hãy tạo lần nạp mới.';
}

const KEY = 'nexus.topup-key';
interface Stored { key: string; amount: string; topupId?: string }
const read = (): Stored | null => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Stored | null; } catch { return null; } };
const write = (s: Stored | null) => { try { if (s) sessionStorage.setItem(KEY, JSON.stringify(s)); else sessionStorage.removeItem(KEY); } catch { /* storage unavailable: a reload then makes a new key, which the server still protects by its own top-up limits */ } };

export function topupKey(amount: string): string {
  const stored = read();
  if (stored && stored.amount === amount) return stored.key;
  const key = 'topup:' + crypto.randomUUID();
  write({ key, amount });
  return key;
}
export const rememberTopup = (amount: string, topupId: string) => { const s = read(); if (s && s.amount === amount) write({ ...s, topupId }); };
export const releaseTopupKey = (finalIds: readonly string[]) => { const s = read(); if (s?.topupId && finalIds.includes(s.topupId)) write(null); };

export const digitsOf = (v: string) => v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);
