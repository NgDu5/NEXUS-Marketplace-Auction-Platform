import { useQuery } from '@tanstack/react-query';
import { cartQuery } from '../api';
import { Breadcrumb } from '../components/Breadcrumb';
import { CartCheckoutBar } from '../components/CartCheckoutBar';
import { CartSellerGroup } from '../components/CartSellerGroup';
import { CartSummary } from '../components/CartSummary';
import { RecoveryBanner } from '../components/RecoveryBanner';
import { useProductDetails } from '../hooks/useProductDetails';
import { usePendingCheckout } from '../hooks/usePendingCheckout';
import { cartSubtotal, cartUnits, sellerNameOf, shortLines } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function CartPage() {
  const cart = useQuery(cartQuery());
  const p = usePendingCheckout();
  const items = cart.data ?? [];
  const subtotal = cartSubtotal(items);
  const short = shortLines(items);
  const units = cartUnits(items);
  const details = useProductDetails(items);
  const sellerName = sellerNameOf(items, details, 'Nhà bán');
  const blocked = short.length > 0 || !!p.op;
  return <>
    <Breadcrumb here="Giỏ hàng" />
    <RecoveryBanner p={p} auto={false} />
    <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface mb-6">Giỏ hàng của bạn <span className="text-primary font-headline-md text-headline-md">({units} sản phẩm)</span></h1>
    <QueryState pending={cart.isPending} error={cart.error} empty={!items.length} emptyText={<span className="flex flex-col items-center gap-3"><span className="font-headline-sm text-headline-sm text-on-surface">Chưa có sản phẩm nào</span><span>Khám phá phiên đấu giá đêm nay hoặc bộ sưu tập mua ngay.</span><Link to="catalog" className="nx-btn h-10">Khám phá danh mục →</Link></span>}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-24 xl:pb-0">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <CartSellerGroup items={items} sellerName={sellerName} subtotal={subtotal} />
        </div>
        <aside className="xl:col-span-4 flex flex-col gap-4">
          <CartSummary units={units} subtotal={subtotal} shortCount={short.length} blocked={blocked} />
        </aside>
      </div>
      <CartCheckoutBar subtotal={subtotal} blocked={blocked} />
    </QueryState>
  </>;
}
