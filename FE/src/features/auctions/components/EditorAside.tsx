import { eventLabel } from '../model';
import type { AuctionEvent } from '../types';
import type { EditorProduct } from '../hooks/useAuctionEditor';
import { vnd } from '../../../shared/lib/format';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function EditorAside({ product, price, inc, event }: { product: EditorProduct | undefined; price: string; inc: string; event: AuctionEvent | undefined }) {
  return (
      <aside className="xl:col-span-4 flex flex-col gap-6"><section className="rounded-xl bg-surface-container-low p-5"><div className="flex items-center justify-between mb-3"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Xem trước thẻ phiên</p><span className="nx-chip bg-secondary-container/50 text-secondary">Sắp diễn ra</span></div>{product && <><ProductImage src={product.main_image_ref} alt="" className="w-full aspect-[4/3] object-cover rounded-lg" /><p className="font-label-sm text-label-sm text-primary mt-3">Phiên đấu giá • {product.sku_code}</p><p className="font-headline-sm text-headline-sm line-clamp-1">{product.title}</p></>}<dl className="mt-3 grid grid-cols-2 gap-2 font-body-sm text-body-sm">{product?.estimated_value && <><dt className="text-on-surface-variant">Giá trị ước tính</dt><dd className="text-right tabular-nums text-on-surface" data-testid="aside-estimate">{vnd(product.estimated_value)}</dd></>}<dt className="text-on-surface-variant">Giá mở màn</dt><dd className="text-right font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(price || 0)}</dd><dt className="text-on-surface-variant">Bước nhảy</dt><dd className="text-right tabular-nums">+{vnd(inc || 0)}</dd><dt className="text-on-surface-variant">Phiên chung</dt><dd className="text-right">{event ? eventLabel(event) : "Chưa chọn"}</dd><dt className="text-on-surface-variant">Quyền tham gia</dt><dd className="text-right text-tertiary">Công khai</dd></dl></section></aside>
  );
}
