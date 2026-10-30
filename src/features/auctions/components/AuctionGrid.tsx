import type { Auction } from '../types';
import type { DiscoveryTab } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function AuctionGrid({ tab, grid }: { tab: DiscoveryTab; grid: readonly Auction[] }) {
  return (
      <section><div className="flex items-end justify-between mb-4"><div><p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{tab === 'ended' ? 'Lưu trữ' : 'Lịch trình phiên'}</p><h2 className="font-headline-md text-headline-md md:font-headline-lg md:text-headline-lg">{tab === 'ended' ? 'Phiên đã kết thúc' : 'Các phiên khác'}</h2></div></div>
        {grid.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{grid.map((a) => <Link key={a.id} to={'auctions/' + a.id} className="rounded-xl bg-surface-container-low overflow-hidden border border-transparent hover:border-primary/40 group flex flex-col"><div className="relative aspect-[4/3] overflow-hidden"><ProductImage src={a.image_ref_snapshot} alt={a.product_title_snapshot} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /><span className="absolute bottom-3 left-3"><Badge value={a.status} /></span><span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-surface-dim/90 font-label-sm text-label-sm">{a.status === 'SCHEDULED' ? <>Mở sau <Countdown deadline={a.starts_at} /></> : a.status === 'ACTIVE' ? <Countdown deadline={a.ends_at} /> : time(a.ends_at)}</span></div>
          <div className="p-4 flex flex-col gap-2 flex-1"><p className="font-label-sm text-label-sm text-on-surface-variant">Người bán: {a.seller_name}</p><h3 className="font-headline-sm text-headline-sm line-clamp-1">{a.product_title_snapshot}</h3><p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{a.product_description_snapshot}</p><div className="mt-auto rounded-lg bg-surface-container p-3 flex items-baseline justify-between"><span className="font-label-sm text-label-sm uppercase text-outline">{a.highest_amount ? 'Giá cao nhất' : 'Giá khởi điểm'}</span><span className="font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(a.highest_amount ?? a.starting_price)}</span></div></div></Link>)}</div> : <p className="py-8 text-center text-on-surface-variant">Không có phiên trong mục này.</p>}
      </section>
  );
}
