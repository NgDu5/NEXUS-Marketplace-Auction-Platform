import type { Auction } from '../../../auctions/types';
import { vnd } from '../../../../shared/lib/format';
import { Countdown } from '../../../../shared/ui/Countdown';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export function LiveAuctionBar({ spotlight, lead }: { spotlight: Auction; lead: string | null }) {
  return (
    <section className="w-full bg-[#1b1f18]/90 backdrop-blur-md border-b border-white/10 relative z-20 py-2" aria-label="Phiên đang diễn ra">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#c3a47b]/20 text-[#dbc39c] font-semibold text-[10px] uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c3a47b] animate-ping" />
            {spotlight.status === 'ACTIVE' ? 'Trực tiếp' : 'Sắp mở'}
          </span>
          <Link to={'auctions/' + spotlight.id} className="text-white/90 font-medium truncate hover:text-[#dbc39c] transition-colors">
            {spotlight.product_title_snapshot}
          </Link>
        </div>
        <div className="flex items-center gap-4 text-white/70">
          <div className="flex items-center gap-1.5 text-[#dbc39c]">
            <Icon name="timer" className="text-[14px]" />
            <Countdown deadline={spotlight.ends_at} className="font-semibold" />
          </div>
          <div className="hidden md:flex items-center gap-1">
            <span className="text-white/50">Mức giá:</span>
            <span className="font-serif text-sm text-white font-medium">{vnd(lead)}</span>
          </div>
          <div className="flex items-center gap-1 text-[#c3a47b]">
            <Icon name="gavel" className="text-[14px]" />
            <span className="text-[10px] uppercase font-semibold">{spotlight.bid_count} lượt đấu</span>
          </div>
        </div>
      </div>
    </section>
  );
}
