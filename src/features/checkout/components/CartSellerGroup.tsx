import type { SellerGroup } from '../model';
import { shortLines } from '../model';
import { CartLineItem } from './CartLineItem';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** One shop's saved items, clearly apart from the other shops. */
export function CartSellerGroup({ group, blocked }: { group: SellerGroup; blocked: boolean }) {
  const short = shortLines(group.items).length > 0;
  return (
    <section className="rounded-xl bg-surface-container-low overflow-hidden border border-outline-variant/30" data-testid="cart-shop" aria-label={`Món đã lưu của ${group.sellerName}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-surface-container border-b border-outline-variant/30">
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-9 h-9 shrink-0 rounded-lg bg-surface-container-high flex items-center justify-center text-primary"><Icon name="storefront" /></span>
          <div className="min-w-0">
            <h2 className="truncate font-label-lg text-label-lg text-on-surface">{group.sellerName}</h2>
            <p className="font-label-sm text-label-sm text-outline">{group.items.length} món đã lưu</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`messages/new?kind=SHOP&seller=${group.sellerId}`} className="nx-btn-secondary h-10 px-4"><Icon name="chat" className="text-[18px]" />Nhắn cửa hàng</Link>
          <Link to={'shops/' + group.sellerId} className="nx-btn-secondary h-10 px-4"><Icon name="storefront" className="text-[18px]" />Xem cửa hàng</Link>
        </div>
      </header>
      <ul className="divide-y divide-outline-variant/20">{group.items.map((i) => <CartLineItem key={i.id} item={i} blocked={blocked} />)}</ul>
      {group.items.length > 1 && (
        <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-outline-variant/30">
          <span className="font-label-md text-label-md text-on-surface-variant">{short ? 'Có món hết hàng hoặc ngừng bán; chỉnh lại trước khi đặt chung.' : 'Mỗi đơn chỉ gồm hàng của một cửa hàng.'}</span>
          <Link to={'checkout?shop=' + group.sellerId} className={`nx-btn h-11 px-5 ${short || blocked ? 'pointer-events-none opacity-50' : ''}`}>Đặt mua {group.items.length} món của cửa hàng này</Link>
        </footer>
      )}
    </section>
  );
}
