import type { CartLine } from '../types';
import { CartLineItem } from './CartLineItem';
import { vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function CartSellerGroup({ items, sellerName, subtotal }: { items: readonly CartLine[]; sellerName: string; subtotal: bigint }) {
  return (
          <section className="rounded-xl bg-surface-container-low overflow-hidden">
            <header className="flex items-center justify-between gap-3 px-5 py-4 bg-surface-container"><div className="flex items-center gap-3"><span className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary"><Icon name="storefront" /></span><div><p className="font-label-lg text-label-lg text-on-surface flex items-center gap-2">{sellerName}<span className="nx-chip bg-tertiary/10 text-tertiary"><Icon name="verified" className="text-[12px]" />Người bán</span></p><p className="font-label-sm text-label-sm text-outline">Một checkout = một nhà bán = một đơn</p></div></div><span className="font-label-sm text-label-sm text-outline uppercase">Nhóm đơn · dự kiến</span></header>
            <ul className="divide-y divide-outline-variant/20">{items.map((i) => <CartLineItem key={i.id} item={i} />)}</ul>
            <footer className="flex items-center justify-between gap-3 px-5 py-4 border-t border-outline-variant/30"><span className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant"><Icon name="sell" className="text-[18px]" />Mã ưu đãi nhà bán </span><span className="flex items-baseline gap-2"><span className="font-label-md text-label-md text-on-surface-variant">Tạm tính nhà bán:</span><span className="font-headline-sm text-headline-sm text-on-surface">{vnd(subtotal)}</span></span></footer>
          </section>
  );
}
