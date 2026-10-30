import type { Auction } from '../../../auctions/types';
import { vnd } from '../../../../shared/lib/format';
import { Countdown } from '../../../../shared/ui/Countdown';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export function LiveAuctionBar({ spotlight, lead }: { spotlight: Auction; lead: string | null }) {
  return (
    <section className="w-full bg-surface-container-low border-b border-surface-variant relative z-20" aria-label="Phiên đang diễn ra">
      <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-2.5 flex flex-wrap items-center justify-between gap-y-2 gap-x-4">
        <div className="flex items-center gap-space-sm min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm uppercase tracking-wide"><span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />{spotlight.status === 'ACTIVE' ? 'Trực tiếp' : 'Sắp mở'}</span>
          
          <Link to={'auctions/' + spotlight.id} className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[200px] sm:max-w-none hover:text-primary">{spotlight.product_title_snapshot}</Link>
        </div>
        <div className="flex items-center gap-space-lg text-body-sm font-body-sm">
          <div className="flex items-center gap-1.5 text-primary"><Icon name="timer" className="text-[16px]" /><Countdown deadline={spotlight.ends_at} className="font-label-md text-label-md tracking-wider font-semibold" /></div>
          <div className="hidden md:flex items-center gap-1 text-on-surface-variant"><span>Hiện tại:</span><span className="font-label-md text-label-md text-primary font-semibold">{vnd(lead)}</span></div>
          <div className="flex items-center gap-1 text-on-surface-variant"><Icon name="gavel" className="text-[16px] text-secondary" /><span className="font-label-sm text-label-sm uppercase text-secondary">{spotlight.bid_count} lượt ra giá</span></div>
        </div>
      </div>
    </section>
  );
}
