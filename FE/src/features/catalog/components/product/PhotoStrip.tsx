import type { ReactNode } from 'react';
import { useImageCycle } from '../../../../shared/hooks/useImageCycle';
import { ProductImage } from '../../../../shared/ui/ProductImage';

/** The photos of one item: a large view and, when there is more than one angle, small pictures to choose from. */
export function PhotoStrip({ images, title, badge, overlay, autoPlayMs = 0 }: { images: readonly string[]; title: string; badge?: ReactNode; overlay?: ReactNode; autoPlayMs?: number }) {
  const [selected, setSelected] = useImageCycle(images.length, autoPlayMs);
  const shown = images[selected] ?? images[0];
  return <div className="flex flex-col gap-3">
    <div className="relative rounded-xl overflow-hidden bg-surface-container-lowest aspect-[4/3]">
      {/* the whole object, never cropped: a cut-off angle is no use to a buyer */}
      <ProductImage src={shown} alt={title} className="w-full h-full object-contain" />
      {badge}
      {overlay}
    </div>
    {images.length > 1 && <ul className="flex flex-wrap gap-2" aria-label="Các góc chụp" data-testid="photo-strip">{images.map((src, i) => <li key={src + i}>
      <button type="button" onClick={() => setSelected(i)} aria-label={`Xem ảnh ${i + 1}`} aria-pressed={i === selected}
        className={`block h-16 w-16 sm:h-[72px] sm:w-[72px] overflow-hidden rounded-lg border-2 bg-surface-container focus-visible:outline-2 focus-visible:outline-primary ${i === selected ? 'border-primary' : 'border-transparent opacity-75 hover:opacity-100'}`}>
        <ProductImage src={src} alt="" className="h-full w-full object-cover" />
      </button>
    </li>)}</ul>}
  </div>;
}
