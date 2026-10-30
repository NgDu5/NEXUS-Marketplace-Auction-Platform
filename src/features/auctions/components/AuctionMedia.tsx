import type { AuctionDetail } from '../types';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function AuctionMedia({ a }: { a: AuctionDetail }) {
  return (
        <section className="relative rounded-xl overflow-hidden bg-surface-container-low"><div className="px-4 py-2 bg-surface-container font-label-sm text-label-sm uppercase text-on-surface">Thông tin và ảnh do người bán cung cấp</div><div className="relative aspect-[4/3]"><ProductImage src={a.image_ref_snapshot} alt={a.product_title_snapshot} className="w-full h-full object-cover" /><div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/70 to-transparent"><p className="font-label-sm text-label-sm uppercase text-primary">{a.condition_snapshot === 'USED' ? 'Đã qua sử dụng' : 'Mới'} • Một đơn vị</p><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">{a.product_title_snapshot}</h1><p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{a.product_description_snapshot}</p></div></div></section>
  );
}
