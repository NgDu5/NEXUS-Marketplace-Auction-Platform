import { useQuery } from '@tanstack/react-query';
import type { AuctionDetail } from '../types';
import { productQuery } from '../../catalog/api';
import { PhotoStrip } from '../../catalog/components/product/PhotoStrip';

export function AuctionMedia({ a }: { a: AuctionDetail }) {
  // the cover is the one frozen with the auction; the other angles come from the product page while it is public
  const product = useQuery({ ...productQuery(a.product_id), enabled: !!a.product_id, retry: false });
  const others = product.data?.main_image_ref === a.image_ref_snapshot ? product.data.gallery ?? [] : [];
  return (
    <section className="rounded-xl overflow-hidden bg-surface-container-low">
      <div className="px-4 py-2 bg-surface-container font-label-sm text-label-sm uppercase text-on-surface">Thông tin và ảnh do người bán cung cấp</div>
      <PhotoStrip key={a.id} images={[a.image_ref_snapshot, ...others]} title={a.product_title_snapshot} badge={
        <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/70 to-transparent">
          <p className="font-label-sm text-label-sm uppercase text-primary">{a.condition_snapshot === 'USED' ? 'Đã qua sử dụng' : 'Mới'} • Một đơn vị</p>
          <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">{a.product_title_snapshot}</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{a.product_description_snapshot}</p>
        </div>
      } />
    </section>
  );
}
