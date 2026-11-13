import type { Product } from '../../types';
import { vnd } from '../../../../shared/lib/format';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';
import { ProductImage } from '../../../../shared/ui/ProductImage';

export function RelatedProducts({ p, items }: { p: Product; items: readonly Product[] }) {
  if (!items.length) return null;
  return (
    <section><div className="flex items-end justify-between mb-4"><div><h2 className="font-headline-md text-headline-md md:font-headline-lg md:text-headline-lg mt-1">Sản phẩm liên quan từ {p.seller_name}</h2></div><Link to="catalog" className="text-primary font-label-md text-label-md flex items-center gap-1">Xem tất cả sản phẩm<Icon name="arrow_forward" className="text-[16px]" /></Link></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-lg">{items.slice(0, 3).map((r) => <Link key={r.id} to={'products/' + r.id} className="bg-surface rounded-xl overflow-hidden border border-surface-variant/60 hover:border-primary/40 group"><div className="aspect-[4/3] overflow-hidden relative"><ProductImage src={r.main_image_ref} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div><div className="p-4"><h3 className="font-headline-sm text-headline-sm line-clamp-1">{r.title}</h3><p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">{r.description}</p><div className="flex justify-between items-baseline mt-3"><span className="font-label-sm text-label-sm text-outline">Giá niêm yết</span><span className="font-headline-sm text-headline-sm text-primary">{vnd(r.price_amount)}</span></div></div></Link>)}</div></section>
  );
}
