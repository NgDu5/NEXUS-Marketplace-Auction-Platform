import type { AuctionEvent } from '../types';
import { Icon } from '../../../shared/ui/Icon';

const VN = 'Asia/Ho_Chi_Minh';
const day = (value: string) => new Date(value).toLocaleDateString('vi-VN', { timeZone: VN, weekday: 'long', day: '2-digit', month: '2-digit' });
const clock = (value: string) => new Date(value).toLocaleTimeString('vi-VN', { timeZone: VN, hour: '2-digit', minute: '2-digit' });
/** A common (Wednesday or Friday) event lasts a whole day; one an administrator opened by hand is shorter and needs its hours. */
const shortWindow = (e: AuctionEvent) => Date.parse(e.base_ends_at) - Date.parse(e.starts_at) < 20 * 60 * 60 * 1000;
const label = (e: AuctionEvent) => shortWindow(e) ? `${day(e.starts_at)}, ${clock(e.starts_at)} đến ${clock(e.base_ends_at)}` : day(e.starts_at);

/** The announcement of the days on which the marketplace holds auctions. Only dates: the lots themselves are listed underneath. */
export function AuctionSchedule({ events, limit = 8 }: { events: readonly AuctionEvent[]; limit?: number }) {
  const days = new Map<string, { running: boolean }>();
  for (const e of [...events].filter((x) => x.phase !== 'BASE_ENDED').sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))) {
    const key = label(e);
    days.set(key, { running: e.phase === 'RUNNING' || !!days.get(key)?.running });
  }
  const shown = [...days].slice(0, limit);
  return <section aria-labelledby="auction-schedule-title" className="rounded-xl bg-surface-container-low p-5 md:p-6 flex flex-col gap-3" data-testid="auction-schedule">
    <h1 id="auction-schedule-title" className="font-headline-md text-headline-md md:font-headline-lg md:text-headline-lg flex items-center gap-3"><Icon name="event" className="text-primary text-[28px]" />Lịch đấu giá của sàn</h1>
    {shown.length === 0
      ? <p className="font-body-md text-body-md text-on-surface-variant">Sàn chưa công bố ngày đấu giá mới.</p>
      : <>
        <p className="font-body-md text-body-md text-on-surface-variant">Sàn tổ chức đấu giá vào các ngày sau:</p>
        <ul className="flex flex-wrap gap-2">{shown.map(([text, { running }]) => <li key={text} className={`rounded-lg px-3 py-2 font-label-lg text-label-lg ${running ? 'bg-primary/15 text-primary' : 'bg-surface-container text-on-surface'}`}>
          {text}{running && <span className="font-label-sm text-label-sm"> · đang diễn ra</span>}</li>)}</ul>
      </>}
  </section>;
}
