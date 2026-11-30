import type { OrderDetail } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function OrderDiscountLines({ order }: { order: Pick<OrderDetail, 'seller_discount' | 'discount_amount' | 'shipping_discount' | 'seller_shipping_discount'> }) {
  return <>
    {big(order.seller_discount ?? 0) > 0n && <div className="flex justify-between gap-2 text-tertiary" data-testid="order-shop-discount"><dt>Mã giảm tiền hàng của cửa hàng</dt><dd className="tabular-nums whitespace-nowrap">− {vnd(order.seller_discount)}</dd></div>}
    {big(order.discount_amount ?? 0) > 0n && <div className="flex justify-between gap-2 text-tertiary" data-testid="order-discount"><dt>Mã giảm tiền hàng của sàn</dt><dd className="tabular-nums whitespace-nowrap">− {vnd(order.discount_amount)}</dd></div>}
    {big(order.shipping_discount ?? 0) > 0n && <div className="flex justify-between gap-2 text-tertiary" data-testid="order-shipping-discount">
      <dt>{big(order.seller_shipping_discount ?? 0) > 0n ? 'Cửa hàng hỗ trợ vận chuyển' : 'Sàn hỗ trợ vận chuyển'}</dt><dd className="tabular-nums whitespace-nowrap">− {vnd(order.shipping_discount)}</dd>
    </div>}
  </>;
}

export function SettlementPanel({ o, goods }: { o: OrderDetail; goods: bigint }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="account_balance" className="text-primary" />Tóm tắt thanh toán</h2></div>
          <dl className="flex flex-col gap-2 font-body-md text-body-md">
            <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">{o.source === 'AUCTION' ? 'Giá chốt thắng' : 'Tiền hàng'}</dt><dd className="tabular-nums">{vnd(goods)}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Phí vận chuyển</dt><dd className="tabular-nums">{vnd(o.shipping_fee)}</dd></div>
            <OrderDiscountLines order={o} />
          </dl>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex items-baseline justify-between gap-2"><p className="font-label-lg text-label-lg">{o.paid_at ? 'Người mua đã trả' : 'Tổng tiền đơn'}</p><p className="font-headline-md text-headline-md text-primary tabular-nums">{vnd(o.total_amount)}</p></div>
        </section>
  );
}
