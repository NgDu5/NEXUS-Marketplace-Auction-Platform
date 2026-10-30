import type { Product } from '../../types';
import { Icon } from '../../../../shared/ui/Icon';
import { ProductImage } from '../../../../shared/ui/ProductImage';

export function ProductGallery({ p, available }: { p: Product; available: number }) {
  return (
      <div className="lg:col-span-7 flex flex-col gap-space-md">
        <div className="relative rounded-xl overflow-hidden bg-surface-container-lowest aspect-[4/3]"><ProductImage src={p.main_image_ref} alt={p.title} className="w-full h-full object-cover" /><span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-dim/90 text-on-surface font-label-sm text-label-sm uppercase"><Icon name="verified" className="text-tertiary text-[16px]" />SKU {p.sku_code} · {available} khả dụng</span></div>
      </div>

  );
}
