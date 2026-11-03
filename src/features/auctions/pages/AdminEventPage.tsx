import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEffects, auctionEventsQuery, createAuctionEvent } from '../api';
import { kindLabel, phaseLabel } from '../model';
import type { AuctionEvent } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { time } from '../../../shared/lib/format';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const MAX_DURATION = 10080;
const MAX_WAIT_DAYS = 30;
const DURATION_PRESETS = [5, 10, 15, 30, 60, 120] as const;
const WAIT_PRESETS = [0, 1, 2, 5, 10, 30, 60] as const;
const choice = 'nx-chip cursor-pointer';

const pad = (n: number) => String(n).padStart(2, '0');
/** `datetime-local` wants local wall time as yyyy-MM-ddTHH:mm. */
const localInput = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const whole = (text: string) => (text.trim() !== '' && Number.isInteger(Number(text)) ? Number(text) : NaN);
const length = (minutes: number) => minutes % 1440 === 0 ? `${minutes / 1440} ngày` : minutes % 60 === 0 && minutes >= 60 ? `${minutes / 60} giờ` : minutes > 60 ? `${Math.floor(minutes / 60)} giờ ${minutes % 60} phút` : `${minutes} phút`;

export function AdminEventPage() {
  const [duration, setDuration] = useState('5');
  const [mode, setMode] = useState<'after' | 'at'>('after');
  const [wait, setWait] = useState('0');
  const [at, setAt] = useState(() => localInput(Date.now() + 10 * 60000));
  const [now, setNow] = useState(() => Date.now());
  const events = useQuery(auctionEventsQuery(5000));
  const action = useAction(auctionEffects);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const minutes = whole(duration);
  const durationOk = minutes >= 1 && minutes <= MAX_DURATION;
  const waitMinutes = whole(wait);
  const atMs = at ? new Date(at).getTime() : NaN;
  const startMs = mode === 'after' ? (waitMinutes >= 0 ? now + waitMinutes * 60000 : NaN) : atMs;
  const secondsToStart = Number.isFinite(startMs) ? Math.max(0, Math.round((startMs - now) / 1000)) : NaN;
  const startOk = Number.isFinite(startMs) && startMs >= now - 60000 && secondsToStart <= MAX_WAIT_DAYS * 86400;
  const valid = durationOk && startOk;
  const endMs = valid ? startMs + minutes * 60000 : NaN;
  const recent = (events.data ?? []).filter((e) => e.kind === 'DEMO').sort((a, b) => b.starts_at.localeCompare(a.starts_at)).slice(0, 6);
  const created = action.data as AuctionEvent | undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const delay = mode === 'after' ? waitMinutes * 60 : secondsToStart; // the clock above ticks every second, so a chosen time is met within a second
    action.mutate(() => createAuctionEvent(minutes, delay));
  };

  return <>
    <OpsHeader title="Mở phiên đấu giá chung" lead="Mở một phiên chung ngoài lịch thứ Tư và thứ Sáu, với thời lượng và giờ bắt đầu do bạn chọn. Seller chọn phiên này khi tạo lô, Buyer đặt giá trong lúc phiên diễn ra." />
    <form className="rounded-xl bg-surface-container-low p-5 md:p-6 flex flex-col gap-6" onSubmit={submit} data-testid="event-form">
      <fieldset className="flex flex-col gap-3 min-w-0">
        <legend className="font-label-lg text-label-lg mb-2">Thời lượng phiên</legend>
        <div className="flex flex-wrap gap-2">{DURATION_PRESETS.map((m) => <button key={m} type="button" aria-pressed={durationOk && minutes === m} onClick={() => setDuration(String(m))}
          className={`${choice} ${durationOk && minutes === m ? 'bg-primary text-on-primary' : ''}`}>{length(m)}</button>)}</div>
        <label className="nx-label max-w-xs">Hoặc nhập số phút (1–{MAX_DURATION}, tối đa 7 ngày)
          <input className="nx-input" name="duration" type="number" inputMode="numeric" min={1} max={MAX_DURATION} step={1} value={duration} onChange={(e) => setDuration(e.target.value)} aria-invalid={!durationOk} /></label>
        {!durationOk && <p role="alert" className="font-body-sm text-body-sm text-error">Thời lượng phải là số phút nguyên từ 1 đến {MAX_DURATION}.</p>}
      </fieldset>
      <fieldset className="flex flex-col gap-3 min-w-0">
        <legend className="font-label-lg text-label-lg mb-2">Bắt đầu</legend>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Cách chọn giờ bắt đầu">
          <label className="flex items-center gap-2 font-label-md text-label-md"><input type="radio" name="mode" checked={mode === 'after'} onChange={() => setMode('after')} />Sau một khoảng thời gian</label>
          <label className="flex items-center gap-2 font-label-md text-label-md"><input type="radio" name="mode" checked={mode === 'at'} onChange={() => setMode('at')} />Vào một giờ cụ thể</label>
        </div>
        {mode === 'after' ? <>
          <div className="flex flex-wrap gap-2">{WAIT_PRESETS.map((m) => <button key={m} type="button" aria-pressed={waitMinutes === m} onClick={() => setWait(String(m))}
            className={`${choice} ${waitMinutes === m ? 'bg-primary text-on-primary' : ''}`}>{m === 0 ? 'Ngay bây giờ' : `Sau ${m} phút`}</button>)}</div>
          <label className="nx-label max-w-xs">Hoặc nhập số phút chờ (0–{MAX_WAIT_DAYS * 1440})
            <input className="nx-input" name="wait" type="number" inputMode="numeric" min={0} max={MAX_WAIT_DAYS * 1440} step={1} value={wait} onChange={(e) => setWait(e.target.value)} aria-invalid={!startOk} /></label>
        </> : <label className="nx-label max-w-xs">Ngày và giờ bắt đầu
          <input className="nx-input" name="at" type="datetime-local" value={at} min={localInput(now)} onChange={(e) => setAt(e.target.value)} aria-invalid={!startOk} /></label>}
        {!startOk && <p role="alert" className="font-body-sm text-body-sm text-error">Giờ bắt đầu phải từ bây giờ đến {MAX_WAIT_DAYS} ngày tới.</p>}
      </fieldset>
      <div className="rounded-lg bg-surface-container p-4 font-body-md text-body-md" data-testid="event-preview" aria-live="polite">
        {valid ? <>Phiên sẽ diễn ra từ <strong>{time(new Date(startMs).toISOString())}</strong> đến <strong>{time(new Date(endMs).toISOString())}</strong> ({length(minutes)}).</> : 'Nhập thời lượng và giờ bắt đầu hợp lệ để xem giờ diễn ra.'}
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Phiên chỉ nhận thêm lô trong lúc còn mở, nên tạo xong hãy cho Seller công bố lô ngay.</p>
      </div>
      <ErrorMessage error={action.error} />
      {created && !action.isPending && <Notice tone="ok" title="Đã mở phiên">
        {kindLabel(created.kind)}: {time(created.starts_at)} → {time(created.base_ends_at)}. Seller vào “Tạo phiên đấu giá” và chọn phiên này.</Notice>}
      <div className="flex justify-end"><button type="submit" className="nx-btn" disabled={!valid || action.isPending}>{action.isPending ? 'Đang tạo…' : 'Mở phiên'}</button></div>
    </form>
    <section className="mt-6" aria-label="Các phiên tùy chỉnh gần đây">
      <h2 className="font-headline-sm text-headline-sm mb-3">Phiên tùy chỉnh gần đây</h2>
      <QueryState pending={events.isPending} error={events.error} empty={!recent.length} emptyText="Chưa có phiên tùy chỉnh nào đang mở hoặc sắp diễn ra.">
        <ul className="flex flex-col gap-2" data-testid="event-list">{recent.map((e) => <li key={e.id} className="rounded-lg bg-surface-container p-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-label-md text-label-md">{kindLabel(e.kind)}</span>
          <span className={`font-label-sm text-label-sm uppercase ${e.phase === 'RUNNING' ? 'text-tertiary' : 'text-on-surface-variant'}`}>{phaseLabel(e.phase)}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">{time(e.starts_at)} → {time(e.base_ends_at)}</span>
          <span className="font-body-sm text-body-sm">{e.lot_count} sản phẩm</span></li>)}</ul>
      </QueryState>
    </section>
  </>;
}
