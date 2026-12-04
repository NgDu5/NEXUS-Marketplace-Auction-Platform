import { Participants } from './Participants';
import type { SellerAuction } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { AuctionStopAction } from './AuctionStopAction';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function LiveAuctionCard({ a }: { a: SellerAuction }) {
  return (
    <article key={a.id} className="rounded-xl bg-surface-container-low p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 mb-4"><div className="lg:col-span-4 relative rounded-lg overflow-hidden aspect-[4/3]"><ProductImage src={a.image_ref_snapshot} alt={a.product_title_snapshot} className="w-full h-full object-cover" /><span className="absolute top-3 left-3 nx-chip bg-tertiary/20 text-tertiary"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />Trực tiếp</span></div>
          <div className="lg:col-span-8 flex flex-col gap-3"><div className="flex flex-wrap justify-between gap-2"><p className="font-label-sm text-label-sm uppercase text-primary">Phiên {a.id.slice(0, 8)}</p><span className="nx-chip bg-surface-container-highest text-on-surface"><Icon name="schedule" className="text-[14px]" />Còn <Countdown deadline={a.ends_at} /></span></div><h3 className="font-headline-md text-headline-md">{a.product_title_snapshot}</h3>
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-surface-container-lowest p-4"><div><p className="font-label-sm text-label-sm uppercase text-outline">Giá khởi điểm</p><p className="font-label-lg text-label-lg tabular-nums text-primary">{vnd(a.starting_price)}</p></div><div><p className="font-label-sm text-label-sm uppercase text-outline">Bước giá tối thiểu</p><p className="font-label-lg text-label-lg tabular-nums">+{vnd(a.bid_increment)}</p></div><div><p className="font-label-sm text-label-sm uppercase text-tertiary">Giá cao nhất (lượt #{a.bid_count})</p><p className="font-headline-sm text-headline-sm text-primary tabular-nums">{a.highest_amount ? vnd(a.highest_amount) : '—'}</p></div></div>
            <Participants a={a} compact />
            <div className="rounded-lg bg-surface-container p-3 flex items-start gap-3 font-body-sm text-body-sm text-on-surface-variant"><Icon name="lock_person" className="text-primary" /><span><span className="text-primary font-label-md text-label-md">Khóa đặt giá tự thân:</span> tài khoản người bán bị chặn đặt giá trên phiên của chính mình.</span></div>
            <div className="flex flex-wrap gap-2 justify-end items-start"><AuctionStopAction id={a.id} as="seller" /><Link to={'auctions/' + a.id} className="nx-btn-secondary h-10">Mở phòng đấu giá<Icon name="open_in_new" className="text-[16px]" /></Link></div></div></article>
  );
}
