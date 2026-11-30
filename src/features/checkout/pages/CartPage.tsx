import { useQuery } from '@tanstack/react-query';
import { cartQuery } from '../api';
import { Breadcrumb } from '../components/Breadcrumb';
import { CartSellerGroup } from '../components/CartSellerGroup';
import { RecoveryBanner } from '../components/RecoveryBanner';
import { usePendingCheckout } from '../hooks/usePendingCheckout';
import { groupBySeller } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

/** Saved items, shop by shop. Nothing is added up here: money is worked out when the buyer chooses to order. */
export function CartPage() {
  const cart = useQuery(cartQuery());
  const p = usePendingCheckout();
  const items = cart.data ?? [];
  const groups = groupBySeller(items);
  return <>
    <Breadcrumb here="Giỏ hàng" />
    <RecoveryBanner p={p} auto={false} />
    <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface mb-2">Giỏ hàng của bạn {items.length > 0 && <span className="text-primary font-headline-md text-headline-md">({items.length} món · {groups.length} cửa hàng)</span>}</h1>
    <p className="mb-6 max-w-2xl font-body-md text-body-md text-on-surface-variant">Món bạn lưu lại để mua sau, xếp riêng theo từng cửa hàng. Giỏ không giữ hàng; tiền hàng và phí vận chuyển được tính khi bạn đặt mua.</p>
    <QueryState pending={cart.isPending} error={cart.error} empty={!items.length} emptyText={<span className="flex flex-col items-center gap-3"><span className="font-headline-sm text-headline-sm text-on-surface">Chưa lưu món nào</span><span>Thấy món ưng ý thì bấm “Thêm vào giỏ” để xem lại sau.</span><Link to="catalog" className="nx-btn h-11 px-5">Khám phá bộ sưu tập</Link></span>}>
      <div className="flex flex-col gap-6">
        {groups.map((group) => <CartSellerGroup key={group.sellerId} group={group} blocked={!!p.op} />)}
      </div>
    </QueryState>
  </>;
}
