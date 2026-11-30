import type { AuctionDetail } from '../types';
import { isOpen } from '../model';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';

export function AuctionHeaderBand({ a }: { a: AuctionDetail }) {
  return (
    <section className="rounded-xl bg-surface-container-low px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-col gap-2"><div className="flex flex-wrap items-center gap-2"><span className="px-2 py-1 rounded bg-surface-container font-label-md text-label-md"><span className="text-outline">PHIÊN</span> <span className="text-primary font-mono">{a.id.slice(0, 8).toUpperCase()}</span></span><Badge value={a.status} /></div><p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5"><Icon name="verified_user" className="text-[16px]" />Nhà bán: <span className="text-on-surface">{a.seller_name}</span> </p></div>
      {isOpen(a) && <div className="flex items-center gap-4 rounded-lg bg-surface-container px-4 py-3"><Icon name="timer" className="text-primary" /><div><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{a.status === 'SCHEDULED' ? 'Mở sau' : 'Thời gian còn lại'}</p><Countdown deadline={a.status === 'SCHEDULED' ? a.starts_at : a.ends_at} serverTime={a.server_time} className="font-headline-md text-headline-md text-primary" /></div></div>}
    </section>
  );
}
