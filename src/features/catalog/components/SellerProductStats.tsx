import { countByStatus } from '../model';
import type { Product } from '../types';
import { Icon } from '../../../shared/ui/Icon';

export function SellerProductStats({ all }: { all: readonly Product[] }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-4 grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div className="rounded-lg bg-surface-container p-4 flex items-center gap-3"><span className="w-10 h-10 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center"><Icon name="storefront" /></span><div><p className="font-label-sm text-label-sm uppercase text-outline">Đang bán</p><p className="font-headline-sm text-headline-sm">{countByStatus(all, 'ACTIVE')} / {all.length}</p></div></div>
      <div className="rounded-lg bg-surface-container p-4 flex items-center gap-3"><span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Icon name="inventory" /></span><div><p className="font-label-sm text-label-sm uppercase text-outline">Tổng khả dụng</p><p className="font-headline-sm text-headline-sm">{all.reduce((n, p) => n + p.available_quantity, 0)} đơn vị</p></div></div>
      
    </section>
  );
}
