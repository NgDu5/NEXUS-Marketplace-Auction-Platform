import { useSession } from '../../identity/hooks/useSession';
import { useBidForm } from '../hooks/useBidForm';
import type { AuctionDetail } from '../types';
import { BidSheet } from './BidSheet';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const fmt = (n: bigint) => new Intl.NumberFormat('vi-VN').format(n);

export function BidForm({ auction, initial, compact = false, confirmSheet = compact, leading = false, onSheetChange }: { auction: AuctionDetail; initial?: string; compact?: boolean; confirmSheet?: boolean; leading?: boolean; onSheetChange?: (open: boolean) => void }) {
  const { me } = useSession();
  const { id, minimum, setAmount, dirty, setDirty, busy, error, setError, ok, setOk, sheet, setSheet, input, trigger, value, stale, set, send, submit } = useBidForm(auction, initial, confirmSheet, onSheetChange);
  return <form className="flex flex-col gap-2.5" onSubmit={(e) => { e.preventDefault(); if (!leading) void submit(); }} data-testid="bid-form">
    {!compact && <div className="grid grid-cols-3 gap-2">{[1n, 2n, 5n].map((k) => <button key={String(k)} type="button" disabled={busy || leading} onClick={() => set(minimum + big(auction.bid_increment) * (k - 1n))} className="h-9 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 font-label-sm text-label-sm disabled:opacity-50 disabled:cursor-not-allowed">+{fmt(big(auction.bid_increment) * k)} ₫</button>)}</div>}
    <label className="relative block"><span className="sr-only">Số tiền đặt giá (VNĐ)</span><input ref={input} inputMode="numeric" autoComplete="off" disabled={leading} aria-describedby={'bid-help-' + id} value={fmt(value)} onChange={(e) => { const digits = e.target.value.replace(/\D/g, '').slice(0, 9); setAmount(digits || '0'); setDirty(true); setOk(null); }} className={`w-full h-12 rounded-lg bg-surface-container-lowest border px-4 pr-10 font-headline-sm text-headline-sm text-primary tabular-nums focus:outline-none disabled:opacity-60 ${stale && !leading ? 'border-error' : 'border-outline-variant focus:border-primary'}`} data-testid="bid-input" /><span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-md text-label-md text-outline">₫</span></label>
    <p id={'bid-help-' + id} className="font-label-sm text-label-sm text-on-surface-variant flex items-center justify-between gap-2"><span>Tối thiểu hiện tại: <span className="text-on-surface tabular-nums">{vnd(minimum)}</span></span>{dirty && !stale && <span className="text-tertiary">đang dùng giá bạn nhập</span>}</p>
    {stale && !leading && <div className="rounded-lg border border-error/40 bg-error-container/20 px-3 py-2 flex flex-wrap items-center justify-between gap-2" role="status"><span className="font-body-sm text-body-sm text-on-surface">Giá tối thiểu đã tăng lên {vnd(minimum)} — giá bạn nhập thấp hơn.</span><button type="button" className="nx-btn-ghost" onClick={() => { set(minimum); input.current?.focus(); }}>Dùng mức tối thiểu mới</button></div>}
    {sheet === null && <ErrorMessage error={error} />}
    {ok && <Notice tone="ok">{ok}</Notice>}
    <button ref={trigger} type="submit" disabled={busy || stale || value <= 0n || leading} aria-haspopup={confirmSheet ? 'dialog' : undefined} className="nx-btn h-11 uppercase tracking-wider"><Icon name={leading ? 'workspace_premium' : 'gavel'} className="text-[18px]" />{leading ? 'Bạn đang dẫn đầu phiên' : busy ? 'Đang gửi giá…' : `${confirmSheet ? 'Đặt giá' : 'Xác nhận đặt giá'} ${vnd(value)}`}</button>
    {sheet !== null && <BidSheet auction={auction} amount={sheet} me={me} busy={busy} error={error} returnFocus={trigger}
      onClose={() => { setSheet(null); setError(null); }}
      onRepick={(v) => { set(v); setSheet(v); setError(null); }}
      onConfirm={() => { void send(sheet).then((done) => { if (done) setSheet(null); }); }} />}
  </form>;
}
