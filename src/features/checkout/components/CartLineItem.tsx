import { removeCartLine, checkoutKeys } from '../api';
import { useCartLine } from '../hooks/useCartLine';
import type { CartLine } from '../types';
import { vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function CartLineItem({ item, blocked = false }: { item: CartLine; blocked?: boolean }) {
  const { qty, error, busy, available, update, short } = useCartLine(item);
  return <li className="p-5 flex flex-col sm:flex-row gap-5">
    <Link to={'products/' + item.product_id} className="relative w-full sm:w-36 aspect-square rounded-lg overflow-hidden bg-surface-container-lowest shrink-0"><ProductImage src={item.main_image_ref} alt={item.title} className="w-full h-full object-cover" /></Link>
    <div className="flex-1 flex flex-col gap-2 min-w-0">
      <div className="flex items-start justify-between gap-3"><h3 className="font-headline-sm text-headline-sm text-on-surface">{item.title}</h3>
        <ActionButton refresh={[checkoutKeys.cart]} className="p-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-high" successText={null} work={() => removeCartLine(item.id)}><Icon name="delete" label="Xóa khỏi giỏ" /></ActionButton></div>
      <div className="flex flex-wrap gap-2"><span className={`nx-chip ${short ? 'bg-error-container/30 text-error' : 'bg-secondary-container/40 text-secondary'}`}>{item.status !== 'ACTIVE' ? 'Ngừng bán' : `Còn ${available} sản phẩm khả dụng`}</span></div>
      <div className="flex items-end justify-between gap-3 mt-auto">
        <div><p className="font-label-sm text-label-sm text-outline">Giá niêm yết</p><p className="font-headline-sm text-headline-sm text-primary">{vnd(item.price_amount)}</p></div>
        <div className="flex items-center rounded-lg bg-surface-container overflow-hidden" aria-label="Số lượng">
          <button type="button" aria-label="Giảm số lượng" disabled={busy || qty <= 1} onClick={() => void update(qty - 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="remove" /></button>
          <span className="w-10 text-center font-label-lg text-label-lg tabular-nums" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Tăng số lượng" disabled={busy || qty >= available} onClick={() => void update(qty + 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="add" /></button>
        </div>
      </div>
      <div className="flex justify-end">
        <Link to={`checkout?product=${item.product_id}&qty=${qty}`} className={`nx-btn h-10 px-5 ${short || blocked ? 'pointer-events-none opacity-50' : ''}`}>Mua ngay</Link>
      </div>
      <ErrorMessage error={error} />
    </div>
  </li>;
}
