import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEffects, auctionEventsQuery, createDemoEvent } from '../api';
import { kindLabel, phaseLabel } from '../model';
import type { AuctionEvent } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { shortTime, time } from '../../../shared/lib/format';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const DURATIONS = [5, 10] as const;
const START_PRESETS = [0, 1, 2, 5, 10, 30, 60] as const;
const MAX_WAIT_MINUTES = 60;
const choice = 'flex items-center gap-2 rounded-lg border px-4 py-3 cursor-pointer font-label-md text-label-md';

export function AdminDemoEventPage() {
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]>(5);
  const [wait, setWait] = useState('0');
  const [now, setNow] = useState(() => Date.now());
  const events = useQuery(auctionEventsQuery(5000));
  const action = useAction(auctionEffects);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const minutes = Number(wait);
  const valid = wait.trim() !== '' && Number.isInteger(minutes) && minutes >= 0 && minutes <= MAX_WAIT_MINUTES;
  const startsAt = valid ? new Date(now + minutes * 60000) : null;
  const endsAt = startsAt ? new Date(startsAt.getTime() + duration * 60000) : null;
  const demo = (events.data ?? []).filter((e) => e.kind === 'DEMO').sort((a, b) => b.starts_at.localeCompare(a.starts_at)).slice(0, 6);
  const created = action.data as AuctionEvent | undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) action.mutate(() => createDemoEvent(duration, minutes * 60));
  };

  return <>
    <OpsHeader title="Phiên đấu giá demo" lead="Tạo một phiên chung ngắn (5 hoặc 10 phút) để chạy thử đấu giá mà không phải đợi thứ Tư hoặc thứ Sáu. Seller chọn phiên này khi tạo lô, Buyer đặt giá trong lúc phiên diễn ra." />
    <form className="rounded-xl bg-surface-container-low p-5 md:p-6 flex flex-col gap-6" onSubmit={submit} data-testid="demo-event-form">
      <fieldset className="flex flex-col gap-3 min-w-0">
        <legend className="font-label-lg text-label-lg mb-2">Thời lượng phiên</legend>
        <div className="flex flex-wrap gap-3">{DURATIONS.map((d) => <label key={d} className={`${choice} ${duration === d ? 'border-primary bg-primary/10' : 'border-outline-variant'}`}>
          <input type="radio" name="duration" checked={duration === d} onChange={() => setDuration(d)} />{d} phút</label>)}</div>
      </fieldset>
      <fieldset className="flex flex-col gap-3 min-w-0">
        <legend className="font-label-lg text-label-lg mb-2">Bắt đầu</legend>
        <div className="flex flex-wrap gap-2">{START_PRESETS.map((m) => <button key={m} type="button" aria-pressed={valid && minutes === m} onClick={() => setWait(String(m))}
          className={`nx-chip cursor-pointer ${valid && minutes === m ? 'bg-primary text-on-primary' : ''}`}>{m === 0 ? 'Ngay bây giờ' : `Sau ${m} phút`}</button>)}</div>
        <label className="nx-label max-w-xs">Hoặc nhập số phút chờ (0–{MAX_WAIT_MINUTES})
          <input className="nx-input" name="wait" type="number" inputMode="numeric" min={0} max={MAX_WAIT_MINUTES} step={1} value={wait} onChange={(e) => setWait(e.target.value)} aria-invalid={!valid} /></label>
        {!valid && <p role="alert" className="font-body-sm text-body-sm text-error">Số phút chờ phải là số nguyên từ 0 đến {MAX_WAIT_MINUTES}.</p>}
      </fieldset>
      <div className="rounded-lg bg-surface-container p-4 font-body-md text-body-md" data-testid="demo-preview" aria-live="polite">
        {startsAt && endsAt ? <>Phiên sẽ diễn ra từ <strong>{shortTime(startsAt.toISOString())}</strong> đến <strong>{shortTime(endsAt.toISOString())}</strong> ({duration} phút).</> : 'Nhập số phút chờ hợp lệ để xem giờ diễn ra.'}
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Phiên chỉ nhận thêm lô trong lúc còn mở, nên tạo xong hãy cho Seller công bố lô ngay.</p>
      </div>
      <ErrorMessage error={action.error} />
      {created && !action.isPending && <Notice tone="ok" title="Đã tạo phiên demo">
        {kindLabel(created.kind)}: {time(created.starts_at)} → {time(created.base_ends_at)}. Seller vào “Tạo phiên đấu giá” và chọn phiên này.</Notice>}
      <div className="flex justify-end"><button type="submit" className="nx-btn" disabled={!valid || action.isPending}>{action.isPending ? 'Đang tạo…' : 'Tạo phiên demo'}</button></div>
    </form>
    <section className="mt-6" aria-label="Các phiên demo gần đây">
      <h2 className="font-headline-sm text-headline-sm mb-3">Phiên demo gần đây</h2>
      <QueryState pending={events.isPending} error={events.error} empty={!demo.length} emptyText="Chưa có phiên demo nào đang mở hoặc sắp diễn ra.">
        <ul className="flex flex-col gap-2" data-testid="demo-events">{demo.map((e) => <li key={e.id} className="rounded-lg bg-surface-container p-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-label-md text-label-md">{kindLabel(e.kind)}</span>
          <span className={`font-label-sm text-label-sm uppercase ${e.phase === 'RUNNING' ? 'text-tertiary' : 'text-on-surface-variant'}`}>{phaseLabel(e.phase)}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">{time(e.starts_at)} → {time(e.base_ends_at)}</span>
          <span className="font-body-sm text-body-sm">{e.lot_count} sản phẩm</span></li>)}</ul>
      </QueryState>
    </section>
  </>;
}
