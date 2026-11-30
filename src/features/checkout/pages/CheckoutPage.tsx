import { useEffect, useRef } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { CheckoutHeader } from '../components/CheckoutHeader';
import { CheckoutStickyBar } from '../components/CheckoutStickyBar';
import { CheckoutOrderCard } from '../components/CheckoutOrderCard';
import { CheckoutPayPanel } from '../components/CheckoutPayPanel';
import { AddressPicker } from '../components/AddressPicker';
import { CouponPanel } from '../components/CouponPanel';
import { RecoveryBanner } from '../components/RecoveryBanner';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { ApiError } from '../../../shared/api/client';
import { Link } from '../../../shared/ui/Link';

export function CheckoutPage() {
  const f = useCheckoutFlow();
  const { codes, setCodes, me, pending, loadError, mixed, p, addresses, usable, addressId, setAddressId, quote, validQuote, busy, error, items, subtotal, getQuote, placeOrder } = f;
  const missing = !addressId;
  const outdated = error instanceof ApiError && error.code === 'ADDRESS_OUTDATED';
  const refused = error instanceof ApiError && error.code === 'CARRIER_REFUSED';
  // the quote is asked from a bar at the bottom of a narrow screen, and these two answers appear above the address list: bring them into view
  const addressProblem = useRef<HTMLDivElement>(null);
  useEffect(() => { if (outdated || refused) addressProblem.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' }); }, [error, outdated, refused]);
  return <>
    <Breadcrumb here="Xác nhận đặt hàng" />
    <RecoveryBanner p={p} auto />
    <CheckoutHeader validQuote={validQuote} />
    <QueryState pending={pending} error={loadError} empty={!items.length} emptyText={<span className="flex flex-col items-center gap-3">{mixed ? 'Giỏ đang lưu món của nhiều cửa hàng — hãy chọn trong giỏ món muốn đặt.' : 'Chưa chọn món nào để đặt.'}<Link to="cart" className="nx-btn h-11 px-5">Mở giỏ hàng</Link><Link to="orders" className="text-primary hover:underline">Xem đơn hàng của tôi</Link></span>}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-28 xl:pb-0">
        <div className="xl:col-span-7 flex flex-col gap-6">
          {(outdated || refused) && <div ref={addressProblem}><Notice tone="error" title={outdated ? 'Cần cập nhật địa chỉ nhận hàng' : 'Chưa giao được tới địa chỉ này'}>
            {error.message} <Link to="addresses" className="underline">Mở sổ địa chỉ</Link>
          </Notice></div>}
          <AddressPicker addresses={usable} pending={addresses.isPending} error={addresses.error} addressId={addressId} setAddressId={setAddressId} validQuote={validQuote} quote={quote} defaultName={me?.full_name} defaultPhone={me?.phone} />
          <CouponPanel codes={codes} setCodes={setCodes} disabled={busy !== null || !!p.op} seller={items[0]?.seller_id ?? ''} />
          <CheckoutOrderCard items={items} sellerName={f.sellerName} subtotal={subtotal} validQuote={validQuote} />
        </div>
        <aside className="xl:col-span-5 flex flex-col gap-6">
          <CheckoutPayPanel validQuote={validQuote} subtotal={subtotal} error={outdated || refused ? null : error} busy={busy} p={p} missing={missing} getQuote={getQuote} placeOrder={placeOrder} />
        </aside>
      </div>
      <CheckoutStickyBar validQuote={validQuote} subtotal={subtotal} busy={busy} p={p} getQuote={getQuote} placeOrder={placeOrder} />
    </QueryState>
  </>;
}
