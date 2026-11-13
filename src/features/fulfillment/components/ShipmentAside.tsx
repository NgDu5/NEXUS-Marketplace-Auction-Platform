import type { OrderSummary } from '../../orders/types';
import { vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function ShipmentAside({ row }: { row: OrderSummary }) {
  return (
        <aside className="xl:col-span-4 flex flex-col gap-6">
          <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" aria-label="Sản phẩm và cước"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="inventory_2" className="text-primary" />Sản phẩm & cước phí</h2>
            <div className="rounded-lg bg-surface-container p-3 flex gap-3"><ProductImage src={row.first_image} alt="" className="w-16 h-16 rounded-lg object-cover" /><div className="min-w-0"><p className="font-label-sm text-label-sm text-primary">{row.first_sku}</p><p className="font-label-lg text-label-lg line-clamp-2">{row.first_title}</p><p className="font-body-sm text-body-sm text-on-surface-variant">× {row.item_count}</p></div></div>
            <dl className="grid grid-cols-2 gap-2 font-body-sm text-body-sm"><dt className="text-on-surface-variant">Cước vận chuyển (đã khóa)</dt><dd className="text-right tabular-nums">{vnd(row.shipping_fee)}</dd><dt className="font-label-md text-label-md border-t border-outline-variant/30 pt-2">Tổng người mua đã trả</dt><dd className="text-right font-headline-sm text-headline-sm text-primary tabular-nums border-t border-outline-variant/30 pt-2">{vnd(row.total_amount)}</dd></dl>
            </section>
        </aside>
  );
}
