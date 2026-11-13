import type { SellerAuction } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Countdown } from '../../../shared/ui/Countdown';
import { Link } from '../../../shared/ui/Link';
import { AuctionStopAction } from './AuctionStopAction';
import { LotTerms } from './LotTerms';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function ScheduledAuctionCard({ a }: { a: SellerAuction }) {
  return (
    <article key={a.id} className="rounded-xl bg-surface-container-low p-4 flex gap-4"><ProductImage src={a.image_ref_snapshot} alt="" className="w-28 h-28 rounded-lg object-cover" /><div className="flex-1 flex flex-col gap-2"><p className="font-label-sm text-label-sm text-primary">#{a.id.slice(0, 8)} • <span className="text-tertiary">Đã giữ 1 đơn vị</span></p><h3 className="font-headline-sm text-headline-sm line-clamp-1">{a.product_title_snapshot}</h3><div className="grid grid-cols-2 gap-2 rounded-lg bg-surface-container-lowest p-3"><div><p className="font-label-sm text-label-sm uppercase text-outline">Bắt đầu sau</p><Countdown deadline={a.starts_at} className="font-label-md text-label-md" /></div><div><p className="font-label-sm text-label-sm uppercase text-outline">Giá khởi điểm</p><p className="font-label-md text-label-md tabular-nums text-primary">{vnd(a.starting_price)}</p></div></div><Link to={'auctions/' + a.id} className="font-label-md text-label-md text-primary self-end">Xem phòng đấu →</Link><AuctionStopAction id={a.id} as="seller" /><LotTerms a={a} /></div></article>
  );
}
