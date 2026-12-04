import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import { goodsAmount } from '../../orders/model';
import type { OrderSummary } from '../../orders/types';
import { createLabel, prepareOrder } from '../api';
import { vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

/** Column headings of the packing table; the rows below are rendered by PackingQueueItem. */
export function PackingQueueHead() {
  return <thead><tr className="border-b border-outline-variant/30 font-label-sm text-label-sm text-outline">
    <th scope="col" className="px-4 py-3 font-medium">Sản phẩm</th>
    <th scope="col" className="px-4 py-3 font-medium">Đơn hàng</th>
    <th scope="col" className="px-4 py-3 font-medium">Người nhận</th>
    <th scope="col" className="px-4 py-3 font-medium text-right">Tiền hàng</th>
    <th scope="col" className="px-4 py-3 font-medium text-right">Thao tác</th>
  </tr></thead>;
}

/** One order of the packing queue as a single compact row: what to pick, whose order, the goods value, the next step and a way into the full order. */
export function PackingQueueItem({ o }: { o: OrderSummary }) {
  const { can } = useSession();
  const review = o.payment_review_status === 'REQUIRED';
  const more = Math.max(0, Number(o.item_count) - 1);
  return (
    <tr className="border-b border-outline-variant/20 last:border-0 align-middle hover:bg-surface-container/50" data-order={o.order_number}>
      <td className="px-4 py-3"><div className="flex items-center gap-3 min-w-56">
        <ProductImage src={o.first_image} alt="" className="size-12 shrink-0 rounded-lg object-cover bg-surface-container" />
        <div className="min-w-0"><p className="font-label-lg text-label-lg line-clamp-1">{o.first_title}{more > 0 && <span className="text-on-surface-variant font-normal"> và {more} sản phẩm khác</span>}</p><p className="font-label-sm text-label-sm text-outline">SKU {o.first_sku} · × {o.item_count}</p></div>
      </div></td>
      <td className="px-4 py-3"><div className="flex flex-col items-start gap-1"><Link to={'seller/orders/' + o.id} className="font-label-lg text-label-lg text-primary whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-primary">#{o.order_number}</Link><span className="flex flex-wrap gap-1"><Badge value={o.status} />{review && <Badge value="REQUIRED" />}</span></div></td>
      <td className="px-4 py-3 text-on-surface-variant whitespace-nowrap">{o.recipient_name}</td>
      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">{vnd(goodsAmount(o))}</td>
      <td className="px-4 py-3"><div className="flex flex-wrap items-center justify-end gap-2">
        {review ? <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-error"><Icon name="report" className="text-[16px]" />Chờ đối soát thanh toán</span> : <>
          {o.status === 'PAID' && can('ORDER.PREPARE') && <ActionButton refresh={orderEffects(o.id)} className="nx-btn h-9 px-3" icon="inventory" work={() => prepareOrder(o.id)}>Lấy hàng</ActionButton>}
          {o.shipment_request_status === 'FAILED' && <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-error"><Icon name="report" className="text-[16px]" />Vận đơn bị từ chối</span>}
          {can('SHIPPING.CREATE_SHIPMENT') && !o.tracking_code && o.status !== 'PAID' && o.shipment_request_status !== 'FAILED' && <ActionButton refresh={orderEffects(o.id)} className="nx-btn h-9 px-3" icon="local_shipping" work={() => createLabel(o.id)}>Tạo vận đơn</ActionButton>}
          {o.tracking_code ? <span className="font-mono text-[12px] text-primary" title="Vận đơn, chờ bưu tá tiếp nhận">{o.tracking_code}</span> : null}</>}
        <Link to={'seller/orders/' + o.id} className="nx-btn-secondary h-9 px-3" aria-label={`Xem chi tiết đơn ${o.order_number}`}>Chi tiết<Icon name="chevron_right" className="text-[18px]" /></Link>
      </div></td>
    </tr>
  );
}
