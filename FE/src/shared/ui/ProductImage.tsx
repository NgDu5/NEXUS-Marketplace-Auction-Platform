import { imageSrc } from '../lib/media';
export function ProductImage({ src, alt, className = '' }: { src: unknown; alt: string; className?: string }) {
  return <img className={className} src={imageSrc(src)} alt={alt} loading="lazy" onError={(e) => { const el = e.currentTarget; if (!el.src.endsWith('/assets/stitch/artifact.svg')) el.src = '/assets/stitch/artifact.svg'; }} />;
}
