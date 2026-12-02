import { Participants } from './Participants';
import { nextMinimum } from '../model';
import type { Auction } from '../types';
import { useAuctionImages } from '../hooks/useAuctionImages';
import { useImageCycle } from '../../../shared/hooks/useImageCycle';
import { CountdownBlocks } from './CountdownBlocks';
import { time, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

function FeaturedMedia({ featured }: { featured: Auction }) {
  const images = useAuctionImages(featured.product_id, featured.image_ref_snapshot);
  const [index] = useImageCycle(images.length, 5000);
  const shown = images[index] ?? featured.image_ref_snapshot;
  return (
    <Link to={'auctions/' + featured.id} className="lg:col-span-7 relative bg-surface-container-lowest p-6 flex items-center justify-center min-h-[280px]">
      <ProductImage src={shown} alt={featured.product_title_snapshot} className="w-full max-h-[420px] object-cover rounded-lg" />
      {images.length > 1 && (
        <span
          aria-hidden="true"
          data-testid="featured-photo-dots"
          className="absolute top-9 right-9 inline-flex items-center gap-1.5 rounded-full border border-[#c3a47b]/30 bg-[rgba(15,20,16,0.72)] px-2.5 py-1.5 backdrop-blur-md"
        >
          {images.map((src, i) => (
            <span
              key={src + i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-4 bg-[#D4B483]' : 'w-1.5 bg-white/40'}`}
            />
          ))}
        </span>
      )}
      <span className="absolute bottom-8 left-8 right-8 sm:right-auto sm:max-w-sm rounded-lg bg-surface-dim/90 backdrop-blur p-3 font-body-sm text-body-sm text-on-surface-variant"><span className="flex items-center gap-1.5 font-label-sm text-label-sm text-primary uppercase"><Icon name="verified" className="text-[14px]" />Thông tin do người bán cung cấp</span>{featured.product_description_snapshot}</span>
      <span className="absolute bottom-8 right-8 hidden sm:block text-right font-label-sm text-label-sm"><span className="block text-on-surface">{featured.bid_count} lượt ra giá</span></span>
    </Link>
  );
}

export function FeaturedAuction({ featured }: { featured: Auction }) {
  return (
      <section className="rounded-xl bg-surface-container-low overflow-hidden" data-testid="featured-auction">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 bg-surface-container"><div className="flex flex-wrap items-center gap-3 font-label-sm text-label-sm"><span className="nx-chip bg-error-container/40 text-error"><span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse" />{featured.status === 'ACTIVE' ? 'Đang đấu giá' : 'Đã lên lịch'}</span></div><span className="font-label-sm text-label-sm text-on-surface-variant">Kết thúc: {time(featured.ends_at)}</span></div>
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <FeaturedMedia key={featured.id} featured={featured} />
          <div className="lg:col-span-5 p-6 flex flex-col gap-4"><p className="font-label-sm text-label-sm text-on-surface-variant">Người bán: <span className="text-primary">{featured.seller_name}</span></p><h2 className="font-headline-md text-headline-md">{featured.product_title_snapshot}</h2>
            <div><p className="font-label-sm text-label-sm uppercase text-on-surface-variant flex items-center gap-1 mb-2"><Icon name="timer" className="text-[16px]" />Thời gian còn lại</p><CountdownBlocks deadline={featured.ends_at} /></div>
            <div className="flex justify-between font-body-sm text-body-sm"><span className="text-on-surface-variant">Giá khởi điểm phiên:</span><span className="text-on-surface-variant tabular-nums">{vnd(featured.starting_price)}</span></div>
            <div className="rounded-lg bg-surface-container p-4 flex items-center justify-between"><div><p className="font-label-sm text-label-sm uppercase text-secondary">Giá hiện tại cao nhất</p><p className="font-headline-lg text-headline-lg text-primary tabular-nums">{vnd(featured.highest_amount ?? featured.starting_price)}</p></div>{featured.highest_amount ? <span className="nx-chip bg-primary text-on-primary">Dẫn đầu</span> : <span className="nx-chip bg-surface-container-highest text-on-surface-variant">Chưa có lượt</span>}</div>
            <Participants a={featured} compact />
            <div className="flex justify-between font-body-sm text-body-sm"><span className="text-on-surface-variant">Bước giá tối thiểu (+{vnd(featured.bid_increment)}):</span><span className="text-on-surface tabular-nums">{vnd(nextMinimum(featured))}</span></div>
            <Link to={'auctions/' + featured.id} className="nx-btn h-12 uppercase tracking-wider"><Icon name="gavel" className="text-[18px]" />Tham gia đấu giá trực tiếp</Link>
            </div>
        </div></section>
  );
}
