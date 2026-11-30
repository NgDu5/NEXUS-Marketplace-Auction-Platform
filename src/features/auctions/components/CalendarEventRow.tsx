import { useState, type FormEvent } from 'react';
import { auctionEffects, moveAuctionEvent } from '../api';
import { canMoveEvent, dayLabel, eventLabel, eventWindow, phaseLabel, vnDay } from '../model';
import type { AuctionEvent } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage } from '../../../shared/ui/Feedback';

/** yyyy-MM-dd of the Vietnamese day that is {@code days} after {@code day}. */
const plusDays = (day: string, days: number) => new Date(Date.parse(day + 'T00:00:00Z') + days * 86400000).toISOString().slice(0, 10);

/** One Wednesday or Friday event of the calendar; an event that has not started can be moved to another day with a reason the sellers will read. */
export function CalendarEventRow({ e }: { e: AuctionEvent }) {
  const [moving, setMoving] = useState(false);
  const action = useAction(auctionEffects);
  const today = vnDay(new Date().toISOString());
  const movable = canMoveEvent(e);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    action.mutate(async () => { await moveAuctionEvent(e.id, String(form.get('date')), String(form.get('reason')).trim()); setMoving(false); });
  };
  return <li className="rounded-lg bg-surface-container p-4" data-event={e.slot_key}>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="font-label-lg text-label-lg min-w-48">{dayLabel(e.starts_at)}</span>
      <span className="font-body-sm text-body-sm text-on-surface-variant">{eventLabel(e)}</span>
      <span className={`font-label-md text-label-md ${e.phase === 'RUNNING' ? 'text-tertiary' : 'text-on-surface-variant'}`}>{phaseLabel(e.phase)}</span>
      <span className="font-body-sm text-body-sm">{e.lot_count} sản phẩm</span>
      {e.moved_from && <span className="nx-chip bg-secondary-container/40 text-secondary" title="Ngày đầu tiên của phiên trước khi được dời">Đã dời từ {dayLabel(e.moved_from)}</span>}
      {movable && !moving && <button type="button" className="nx-btn-ghost ml-auto h-9 px-3" onClick={() => setMoving(true)} aria-label={`Dời ngày phiên ${dayLabel(e.starts_at)}`}>Dời ngày</button>}
    </div>
    <p className="font-body-sm text-body-sm text-outline mt-1">{eventWindow(e)}</p>
    {moving && <form onSubmit={submit} className="mt-3 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-end gap-3" data-testid="move-form">
      <label className="nx-label">Ngày mới<input className="nx-input h-11" type="date" name="date" required min={plusDays(today, 1)} max={plusDays(today, 120)} defaultValue={plusDays(vnDay(e.starts_at), 1)} /></label>
      <label className="nx-label">Lý do (người bán sẽ đọc)<input className="nx-input h-11" name="reason" required minLength={5} maxLength={300} placeholder="Ví dụ: sàn nghỉ lễ ngày này" /></label>
      <span className="flex gap-2"><button type="submit" className="nx-btn h-11" disabled={action.isPending}>{action.isPending ? 'Đang dời…' : 'Dời ngày'}</button><button type="button" className="nx-btn-secondary h-11" onClick={() => setMoving(false)}>Hủy</button></span>
      <p className="md:col-span-3 font-body-sm text-body-sm text-on-surface-variant">Sản phẩm đã đăng trong phiên được dời theo, người bán nhận thông báo. Giờ bắt đầu và thời lượng giữ nguyên.</p>
      <ErrorMessage error={action.error} className="md:col-span-3" />
    </form>}
  </li>;
}
