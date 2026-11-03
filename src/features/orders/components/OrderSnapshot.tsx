import { conditionLabel } from '../../catalog/model';
import type { OrderDetail } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function OrderSnapshot({ o }: { o: OrderDetail }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="photo_camera" className="text-primary" />Ảnh chụp bất biến lúc mua (snapshot)</h2><span className="font-mono text-[11px] text-outline">v{o.items.map((i) => i.product_version_snapshot).join(',')}</span></div>
          <ul className="flex flex-col gap-4">{o.items.map((i) => <li key={i.id} className="flex flex-col sm:flex-row gap-4 rounded-lg bg-surface-container p-4"><div className="relative w-full sm:w-36 aspect-square rounded-lg overflow-hidden bg-surface-container-lowest shrink-0"><ProductImage src={i.image_ref_snapshot} alt={i.product_title_snapshot} className="w-full h-full object-cover" /><span className="absolute bottom-1 left-1 px-1.5 rounded bg-surface-dim/90 font-mono text-[11px]">{i.sku_snapshot}</span></div>
            <div className="flex-1 flex flex-col gap-2"><div className="flex items-start justify-between gap-2"><p className="font-label-sm text-label-sm uppercase text-outline">{o.seller_name_snapshot} • {conditionLabel(i.condition_snapshot)}</p></div><h3 className="font-headline-sm text-headline-sm text-on-surface">{i.product_title_snapshot}</h3><p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{i.product_description_snapshot}</p><div className="flex items-baseline justify-between mt-auto"><span className="font-label-md text-label-md text-on-surface-variant">Đơn giá chốt:</span><span><span className="font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(i.unit_price_snapshot)}</span> <span className="font-label-sm text-label-sm text-outline">× {i.quantity}</span></span></div></div></li>)}</ul></section>
  );
}
