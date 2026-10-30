import { Breadcrumb } from '../components/Breadcrumb';
import { CheckoutHeader } from '../components/CheckoutHeader';
import { CheckoutStickyBar } from '../components/CheckoutStickyBar';
import { CheckoutOrderCard } from '../components/CheckoutOrderCard';
import { CheckoutPayPanel } from '../components/CheckoutPayPanel';
import { AddressPicker } from '../components/AddressPicker';
import { RecoveryBanner } from '../components/RecoveryBanner';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function CheckoutPage() {
  const f = useCheckoutFlow();
  const { me, cart, p, addresses, usable, addressId, setAddressId, quote, validQuote, busy, error, items, subtotal, getQuote, placeOrder } = f;
  const missing = !addressId;
  return <>
    <Breadcrumb here="Xác nhận đặt hàng" />
    <RecoveryBanner p={p} auto />
    <CheckoutHeader validQuote={validQuote} />
    <QueryState pending={cart.isPending} error={cart.error} empty={!items.length} emptyText={<span className="flex flex-col items-center gap-3">Giỏ hàng trống — không có gì để đặt.<Link to="orders" className="text-primary hover:underline">Xem đơn hàng của tôi</Link></span>}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-28 xl:pb-0">
        <div className="xl:col-span-7 flex flex-col gap-6">
          <AddressPicker addresses={usable} pending={addresses.isPending} error={addresses.error} addressId={addressId} setAddressId={setAddressId} validQuote={validQuote} quote={quote} defaultName={me?.full_name} defaultPhone={me?.phone} />
          <CheckoutOrderCard items={items} sellerName={f.sellerName} subtotal={subtotal} validQuote={validQuote} />
        </div>
        <aside className="xl:col-span-5 flex flex-col gap-6">
          <CheckoutPayPanel validQuote={validQuote} subtotal={subtotal} error={error} busy={busy} p={p} missing={missing} getQuote={getQuote} placeOrder={placeOrder} />
        </aside>
      </div>
      <CheckoutStickyBar validQuote={validQuote} subtotal={subtotal} busy={busy} p={p} getQuote={getQuote} placeOrder={placeOrder} />
    </QueryState>
  </>;
}
