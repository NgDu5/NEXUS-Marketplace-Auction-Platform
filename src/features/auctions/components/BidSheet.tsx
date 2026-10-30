import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../../shared/api/client';
import { addressesQuery } from '../../identity/api';
import { useCountdown } from '../../../shared/hooks/useCountdown';
import { useModalDialog } from '../../../shared/hooks/useDialog';
import type { Profile } from '../../identity/types';
import { nextMinimum } from '../model';
import type { AuctionDetail } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function BidSheet({ auction, amount, me, busy, error, onConfirm, onRepick, onClose, returnFocus }: {
  auction: AuctionDetail; amount: bigint; me: Profile | null | undefined; busy: boolean; error: Error | null;
  onConfirm: () => void; onRepick: (v: bigint) => void; onClose: () => void; returnFocus: RefObject<HTMLElement | null>;
}) {
  const book = useQuery(addressesQuery()).data;
  const defaultAddress = (Array.isArray(book) ? book : []).find((a) => a.is_active && a.is_default);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [locked] = useState(() => big(auction.highest_amount));
  const minimum = nextMinimum(auction);
  const { over } = useCountdown(auction.ends_at, auction.server_time);
  const ended = over || auction.status !== 'ACTIVE';
  const retryPending = error instanceof ApiError && (error.outcomeUnknown || error.status >= 500);
  const ownLead = big(auction.highest_amount) === amount && !!auction.bids[0]?.mine;
  const stale = amount < minimum && !retryPending && !ownLead;
  const lead = big(auction.highest_amount);
  const shipping = big(auction.shipping_fee_snapshot);
  useEffect(() => { const root = document.getElementById('root'); if (!root) return; root.inert = true; return () => { root.inert = false; }; }, []);
  useModalDialog(true, () => { if (!busy) onClose(); }, panel, returnFocus, closeBtn);
  return createPortal(<div className="fixed inset-0 z-[120]" data-testid="bid-sheet-layer">
    <div className="absolute inset-0 bg-surface-container-lowest/70 backdrop-blur-sm" aria-hidden="true" onClick={() => { if (!busy) onClose(); }} data-testid="bid-sheet-backdrop" />
    <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="bid-sheet-title" aria-describedby="bid-sheet-amount" data-testid="bid-sheet"
      className="absolute bottom-0 inset-x-0 mx-auto max-w-lg bg-surface-container-high rounded-t-2xl shadow-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-3.5 max-h-[85vh] overflow-y-auto motion-safe:animate-[sheet-in_200ms_ease-out]">
      <div className="flex items-center justify-between pb-1 relative">
        <div className="w-10 h-1 rounded-full bg-surface-variant absolute left-1/2 -translate-x-1/2 -top-2" aria-hidden="true" />
        <h2 id="bid-sheet-title" className="flex items-center gap-1.5 mt-2 font-headline-sm text-headline-sm text-on-surface"><Icon name="assignment_turned_in" className="text-primary text-[20px]" />Xác Nhận Đặt Giá</h2>
        <button ref={closeBtn} type="button" onClick={onClose} disabled={busy} aria-label="Hủy, đóng xác nhận" className="w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors mt-1 disabled:opacity-40"><Icon name="close" className="text-[20px]" /></button>
      </div>
      <div className="p-3.5 rounded-xl bg-surface-container text-center flex flex-col items-center justify-center" id="bid-sheet-amount">
        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Mức giá bạn đang gửi vào phòng</span>
        <div className="flex items-baseline gap-1 mt-1"><span className="font-headline-xl text-headline-xl font-bold text-primary tabular-nums" data-testid="bid-sheet-value">{new Intl.NumberFormat('vi-VN').format(amount)}</span><span className="font-headline-sm text-headline-sm text-primary">₫</span></div>
        <span className="text-[11px] font-body-sm text-tertiary-fixed-dim mt-1">{lead > 0n ? `Cao hơn giá dẫn đầu ${vnd(amount - lead)}` : `Giá khởi điểm ${vnd(auction.starting_price)}`} · bước giá {vnd(auction.bid_increment)}</span>
      </div>
      {stale && !ended && <div className="rounded-lg border border-error/40 bg-error-container/20 p-3 flex flex-col gap-2" role="alert" data-testid="bid-sheet-stale">
        <p className="font-body-sm text-body-sm text-on-surface">Đã có người trả cao hơn trong lúc bạn xác nhận. Giá tối thiểu mới là <b className="tabular-nums">{vnd(minimum)}</b> (dẫn đầu {vnd(lead)}{locked !== lead ? `, lúc mở là ${vnd(locked)}` : ''}). Mức {vnd(amount)} sẽ không được nhận.</p>
        <button type="button" className="nx-btn-ghost self-start" onClick={() => onRepick(minimum)}>Chọn mức mới {vnd(minimum)}</button>
      </div>}
      {ownLead && retryPending && <p className="font-body-sm text-body-sm text-tertiary" role="status">Máy chủ đang cho thấy lượt của bạn dẫn đầu ở mức này — gửi lại để xác nhận kết quả (không tạo lượt mới).</p>}
      {ended && <div role="alert" className="rounded-lg border border-error/40 bg-error-container/20 p-3 font-body-sm text-body-sm" data-testid="bid-sheet-ended">Phiên đã hết giờ hoặc không còn nhận lượt đặt giá. Lượt đặt sẽ không được gửi.</div>}
      <div className="rounded-xl bg-surface-container-low p-3 flex flex-col gap-2 text-body-sm font-body-sm">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-surface-variant"><span className="text-on-surface-variant shrink-0">Tài khoản đặt giá:</span><span className="flex items-center gap-1.5 min-w-0"><span className="font-label-md text-label-md font-semibold text-on-surface truncate">{me?.full_name ?? ''}</span></span></div>
        <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-surface-variant"><span className="text-on-surface-variant shrink-0">Địa chỉ giao nhận:</span><span className="text-right text-on-surface font-medium truncate max-w-[200px]" title={defaultAddress?.full_address ?? ''}>{defaultAddress?.full_address || 'Chưa có địa chỉ mặc định — thêm trong Sổ địa chỉ'}</span></div>
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-surface-variant"><span className="text-on-surface-variant">Mã phiên:</span><span className="font-label-md text-label-md text-secondary tabular-nums">#{auction.id.slice(0, 8).toUpperCase()}</span></div>
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-surface-variant"><span className="flex flex-col"><span className="text-on-surface-variant">Cước vận chuyển mô phỏng (đã khóa):</span><span className="text-[10px] text-tertiary-fixed-dim">khóa khi lên lịch phiên</span></span><span className="text-on-surface font-medium tabular-nums">+{vnd(shipping)}</span></div>
        <div className="flex items-center justify-between gap-2 pt-1"><span className="font-label-lg text-label-lg font-bold text-on-surface">Tổng thanh toán nếu thắng:</span><span className="font-headline-sm text-headline-sm font-bold text-primary tabular-nums whitespace-nowrap" data-testid="bid-sheet-total">{vnd(amount + shipping)}</span></div>
      </div>
      <div className="flex flex-col gap-1.5 p-2 rounded-lg bg-surface-container text-on-surface-variant text-[11px] font-body-sm">
        <span className="flex items-center gap-2"><Icon name="schedule" className="text-[18px] text-tertiary shrink-0" /><span>Thời hạn hoàn tất thanh toán: <strong>24 giờ</strong> kể từ lúc chốt phiên.</span></span>
      </div>
      <ErrorMessage error={error} />
      <button type="button" onClick={onConfirm} disabled={busy || stale || (ended && !retryPending)} data-testid="bid-sheet-confirm" aria-busy={busy}
        className="w-full h-12 rounded-lg bg-primary hover:bg-primary-container transition-all text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
        <Icon name="verified" className="text-[20px]" fill />{busy ? 'ĐANG GỬI GIÁ…' : retryPending ? 'GỬI LẠI CÙNG LƯỢT ĐẶT' : 'XÁC NHẬN ĐẶT GIÁ'}
      </button>
    </div>
  </div>, document.body);
}
