import { ProductImage } from '../../../shared/ui/ProductImage';

/** Photos of the papers that come with a product (invoice, certificate, appraisal); each opens full size in a new tab. */
export function DocumentPhotos({ photos, size = 'size-16' }: { photos?: readonly string[]; size?: string }) {
  if (!photos?.length) return null;
  return <ul className="flex flex-wrap gap-2" data-testid="document-photos" aria-label="Ảnh giấy tờ kèm theo">{photos.map((src, i) => <li key={src}>
    <a href={src} target="_blank" rel="noreferrer" aria-label={`Xem ảnh giấy tờ ${i + 1} cỡ đầy đủ`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary"><ProductImage src={src} alt={`Giấy tờ ${i + 1}`} className={`${size} rounded-lg object-cover bg-surface-container`} /></a>
  </li>)}</ul>;
}
