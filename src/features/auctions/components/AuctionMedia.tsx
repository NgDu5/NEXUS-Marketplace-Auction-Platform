import type { AuctionDetail, BidLine } from '../types';
import { useAuctionImages } from '../hooks/useAuctionImages';
import { PhotoStrip } from '../../catalog/components/product/PhotoStrip';
import { BidHistory } from './BidHistory';

export function AuctionMedia({ a, bids = a.bids }: { a: AuctionDetail; bids?: readonly BidLine[] }) {
  const images = useAuctionImages(a.product_id, a.image_ref_snapshot);
  return (
    <section className="rounded-xl">
      <PhotoStrip
        key={a.id}
        images={images}
        autoPlayMs={5000}
        title={a.product_title_snapshot}
        badge={
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pr-24 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/75 to-transparent">
            <p className="font-label-sm text-label-sm uppercase text-primary">{a.condition_snapshot === 'USED' ? 'Đã qua sử dụng' : 'Mới'} • Một đơn vị</p>
            <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">{a.product_title_snapshot}</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{a.product_description_snapshot}</p>
          </div>
        }
        overlay={<BidHistory a={a} bids={bids} variant="overlay" />}
      />
    </section>
  );
}
