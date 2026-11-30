import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEffects, auctionEventsQuery, openAuctionMonth } from '../api';
import { CalendarEventRow } from '../components/CalendarEventRow';
import { eventsByMonth, monthOptions } from '../model';
import type { AuctionMonthResult } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

/** The auction calendar: the admin opens the Wednesday and Friday events of a month in one step and moves an event that has not started to another day. */
export function AdminCalendarPage() {
  const options = useMemo(() => monthOptions(new Date()), []);
  const [month, setMonth] = useState(options[1]?.value ?? options[0].value);
  const events = useQuery(auctionEventsQuery(15000));
  const open = useAction(auctionEffects);
  const result = open.data as AuctionMonthResult | undefined;
  const chosen = options.find((o) => o.value === month) ?? options[0];
  const groups = eventsByMonth(events.data ?? []);
  return <>
    <OpsHeader title="Lịch phiên đấu giá" lead="Mở lịch cả tháng một lần: sàn tạo các phiên thứ Tư và thứ Sáu của tháng đó và báo ngày diễn ra cho người bán. Phiên chưa bắt đầu có thể dời sang ngày khác." />
    <section className="rounded-xl bg-surface-container-low p-5 md:p-6 mb-6" aria-label="Mở lịch theo tháng">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); open.mutate(() => openAuctionMonth(chosen.year, chosen.month)); }} data-testid="month-form">
        <label className="nx-label">Tháng cần mở<select className="nx-input h-11 min-w-44" value={month} onChange={(e) => setMonth(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
        <button type="submit" className="nx-btn h-11" disabled={open.isPending}>{open.isPending ? 'Đang mở…' : 'Mở lịch tháng'}</button>
        <p className="font-body-sm text-body-sm text-on-surface-variant basis-full md:basis-auto md:max-w-md">Phiên đã có sẽ giữ nguyên. Mỗi phiên bắt đầu 00:00 và kéo dài 24 giờ. Người bán nhận một thông báo liệt kê các ngày mới mở.</p>
      </form>
      <ErrorMessage error={open.error} className="mt-4" />
      {result && !open.isPending && (result.created > 0
        ? <Notice tone="ok" title={`Đã mở ${result.created} phiên của ${chosen.label.toLowerCase()}`} className="mt-4">Người bán đã được thông báo các ngày diễn ra.</Notice>
        : <Notice tone="info" title={`${chosen.label} đã đủ ${result.total} phiên`} className="mt-4">Không có phiên mới cần tạo, và không gửi thông báo.</Notice>)}
    </section>
    <QueryState pending={events.isPending} error={events.error} empty={!groups.length} emptyText="Chưa có phiên nào trong lịch. Hãy mở lịch cho một tháng.">
      <div className="flex flex-col gap-8" data-testid="calendar">{groups.map((g) => <section key={g.month} aria-labelledby={'month-' + g.month}>
        <h2 id={'month-' + g.month} className="font-headline-sm text-headline-sm mb-3">{g.label} <span className="font-body-md text-body-md text-on-surface-variant">({g.events.length} phiên)</span></h2>
        <ul className="flex flex-col gap-2">{g.events.map((e) => <CalendarEventRow key={e.id} e={e} />)}</ul>
      </section>)}</div>
    </QueryState>
  </>;
}
