import type { Product } from '../../types';
import { Icon } from '../../../../shared/ui/Icon';
import { PhotoStrip } from './PhotoStrip';

export function ProductGallery({ p, available }: { p: Product; available: number }) {
  return (
    <div className="lg:col-span-7 flex flex-col gap-space-md">
      <PhotoStrip key={p.id} images={[p.main_image_ref, ...(p.gallery ?? [])]} title={p.title}
        badge={<span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-dim/90 text-on-surface font-label-sm text-label-sm uppercase"><Icon name="verified" className="text-tertiary text-[16px]" />SKU {p.sku_code}</span>} />
      <div className="flex items-center justify-between rounded-xl border border-primary/50 bg-primary/10 px-5 py-3" data-testid="product-quantity">
        <span className="font-headline-sm text-headline-sm text-on-surface">Số lượng</span>
        <strong className="font-headline-lg text-headline-lg tabular-nums text-primary">{available}</strong>
      </div>
    </div>
  );
}
