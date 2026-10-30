import { kindLabel, phaseLabel } from '../model';
import type { AuctionEvent } from '../types';
import { time } from '../../../shared/lib/format';

export function EventsBand({ events }: { events: readonly AuctionEvent[] }) {
  if (events.length === 0) return null;
  return <section aria-label="Phiên đấu giá chung" className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" data-testid="events-band">
    <h2 className="font-headline-sm text-headline-sm">Phiên đấu giá chung</h2>
    <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">{events.map((e) => <li key={e.id} className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
      <p className="font-label-md text-label-md">{kindLabel(e.kind)}</p>
      <p className={`font-label-sm text-label-sm uppercase ${e.phase === 'RUNNING' ? 'text-tertiary' : 'text-on-surface-variant'}`}>{phaseLabel(e.phase)}</p>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{time(e.starts_at)} → {time(e.base_ends_at)}</p>
      <p className="font-body-sm text-body-sm">{e.lot_count} sản phẩm{e.running_lots > 0 ? ` · ${e.running_lots} đang diễn ra` : ''}</p>
      {e.phase === 'BASE_ENDED' && e.running_lots > 0 && <p className="font-body-sm text-body-sm text-primary">Hết giờ cơ sở nhưng còn sản phẩm đang được gia hạn.</p>}
    </li>)}</ul>
  </section>;
}
