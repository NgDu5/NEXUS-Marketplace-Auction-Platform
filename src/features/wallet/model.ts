import type { LedgerSource, Topup, TopupStatus } from './api';

export const SOURCE_LABEL: Record<LedgerSource, string> = { TOPUP: 'Nạp ví', ORDER_PAYMENT: 'Thanh toán đơn', REFUND: 'Hoàn tiền về ví' };
export const SOURCE_FILTERS: [string, string][] = [['', 'Tất cả'], ['TOPUP', 'Nạp ví'], ['ORDER_PAYMENT', 'Thanh toán đơn'], ['REFUND', 'Hoàn tiền']];

type Mode = Pick<Topup, 'provider_mode'>['provider_mode'];
export const topupLabel = (status: TopupStatus, mode: Mode): string => (status === 'PENDING' ? (mode === 'SIMULATED' ? 'Chờ Support xác nhận (mô phỏng)' : 'Đang chờ cổng VNPAY') : TOPUP_LABEL[status]);
const TOPUP_LABEL: Record<TopupStatus, string> = { PENDING: 'Đang chờ', UNKNOWN: 'Chưa rõ kết quả', SUCCEEDED: 'Đã cộng vào ví', FAILED: 'Không thành công' };
export function topupHelp(t: Pick<Topup, 'status' | 'provider_mode' | 'resumable'>): string {
  if (t.status === 'SUCCEEDED') return 'Số tiền đã được cộng vào ví đúng một lần.';
  if (t.status === 'FAILED') return 'Giao dịch bị hủy hoặc thất bại; số dư không thay đổi. Bạn có thể nạp lại.';
  if (t.provider_mode === 'SIMULATED') return t.status === 'PENDING'
    ? 'Chế độ mô phỏng: không có cổng thanh toán và không chuyển sang VNPAY. Số dư chưa đổi; nhân viên Hỗ trợ xác nhận kết quả cho lần nạp này.'
    : 'Kết quả mô phỏng chưa rõ. Số dư chưa đổi; nhân viên Hỗ trợ sẽ xác nhận lại lần nạp này.';
  if (t.status === 'UNKNOWN') return 'Chưa nhận được kết quả chắc chắn từ VNPAY. Số dư chưa được cộng; hệ thống sẽ tự truy vấn lại cùng mã giao dịch (không mở lại cổng để tránh trả hai lần).';
  return t.resumable
    ? 'Số dư chưa thay đổi. Bạn có thể quay lại cổng VNPAY sandbox để hoàn tất đúng lần nạp này; kết quả chỉ được tính khi máy chủ xác minh với VNPAY.'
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
