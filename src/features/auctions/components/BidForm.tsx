import { useSession } from '../../identity/hooks/useSession';
import { useBidForm } from '../hooks/useBidForm';
import type { AuctionDetail } from '../types';
import { BidSheet } from './BidSheet';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const fmt = (n: bigint) => new Intl.NumberFormat('vi-VN').format(n);

export function BidForm({ auction, initial, compact = false, confirmSheet = compact, onSheetChange }: { auction: AuctionDetail; initial?: string; compact?: boolean; confirmSheet?: boolean; onSheetChange?: (open: boolean) => void }) {
  const { me } = useSession();
  const { id, minimum, setAmount, dirty, setDirty, busy, error, setError, ok, setOk, sheet, setSheet, input, trigger, value, stale, set, send, submit } = useBidForm(auction, initial, confirmSheet, onSheetChange);
  return <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void submit(); }} data-testid="bid-form">
    {!compact && <><div className="flex items-center justify-between"><span className="font-label-lg text-label-lg">Mức giá bạn đề xuất</span><span className="font-label-sm text-label-sm text-outline">Đơn vị: Việt Nam Đồng</span></div>
      <div className="grid grid-cols-3 gap-2">{[1n, 2n, 5n].map((k) => <button key={String(k)} type="button" onClick={() => set(minimum + big(auction.bid_increment) * (k - 1n))} className="h-10 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 font-label-md text-label-md">+{fmt(big(auction.bid_increment) * k)} ₫</button>)}</div></>}
    <label className="relative block"><span className="sr-only">Số tiền đặt giá (VNĐ)</span><input ref={input} inputMode="numeric" autoComplete="off" aria-describedby={'bid-help-' + id} value={fmt(value)} onChange={(e) => { const digits = e.target.value.replace(/\D/g, '').slice(0, 9); setAmount(digits || '0'); setDirty(true); setOk(null); }} className={`w-full h-14 rounded-lg bg-surface-container-lowest border px-4 pr-10 font-headline-sm text-headline-sm text-primary tabular-nums focus:outline-none ${stale ? 'border-error' : 'border-outline-variant focus:border-primary'}`} data-testid="bid-input" /><span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-md text-label-md text-outline">₫</span></label>
    <p id={'bid-help-' + id} className="font-body-sm text-body-sm text-on-surface-variant">Tối thiểu hiện tại: <span className="text-on-surface tabular-nums">{vnd(minimum)}</span>{dirty && !stale && <span className="text-tertiary"> · đang dùng giá bạn nhập</span>}</p>
    {stale && <div className="rounded-lg border border-error/40 bg-error-container/20 p-3 flex flex-wrap items-center justify-between gap-2" role="status"><span className="font-body-sm text-body-sm text-on-surface">Giá tối thiểu đã tăng lên {vnd(minimum)} — giá bạn nhập thấp hơn.</span><button type="button" className="nx-btn-ghost" onClick={() => { set(minimum); input.current?.focus(); }}>Dùng mức tối thiểu mới</button></div>}
    {sheet === null && <ErrorMessage error={error} />}
    {ok && <Notice tone="ok">{ok}</Notice>}
    <button ref={trigger} type="submit" disabled={busy || stale || value <= 0n} aria-haspopup={confirmSheet ? 'dialog' : undefined} className="nx-btn h-12 uppercase tracking-wider"><Icon name="gavel" className="text-[18px]" />{busy ? 'Đang gửi giá…' : `${confirmSheet ? 'Đặt giá' : 'Xác nhận đặt giá'} ${vnd(value)}`}</button>
    {sheet !== null && <BidSheet auction={auction} amount={sheet} me={me} busy={busy} error={error} returnFocus={trigger}
      onClose={() => { setSheet(null); setError(null); }}
      onRepick={(v) => { set(v); setSheet(v); setError(null); }}
      onConfirm={() => { void send(sheet).then((done) => { if (done) setSheet(null); }); }} />}
  </form>;
}
