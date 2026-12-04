import type { AuctionDetail } from '../types';
import { isOpen } from '../model';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';

export function AuctionHeaderBand({ a }: { a: AuctionDetail }) {
  return (
    <section className="rounded-xl bg-surface-container-low px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-surface-container font-label-sm text-label-sm"><span className="text-outline">PHIÊN</span> <span className="text-primary font-mono">{a.id.slice(0, 8).toUpperCase()}</span></span>
          <Badge value={a.status} />
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5"><Icon name="verified_user" className="text-[15px]" />Nhà bán: <span className="text-on-surface">{a.seller_name}</span></p>
      </div>
      {isOpen(a) && <div className="flex items-center gap-3 rounded-lg bg-surface-container px-3.5 py-1.5"><Icon name="timer" className="text-primary text-[18px]" /><div className="flex items-baseline gap-2.5"><span className="font-label-sm text-label-sm uppercase text-on-surface-variant">{a.status === 'SCHEDULED' ? 'Mở sau' : 'Còn lại'}</span><Countdown deadline={a.status === 'SCHEDULED' ? a.starts_at : a.ends_at} serverTime={a.server_time} className="font-headline-sm text-headline-sm text-primary" /></div></div>}
    </section>
  );
}
