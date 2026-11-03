import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import { goodsAmount } from '../../orders/model';
import type { OrderSummary } from '../../orders/types';
import { createLabel, prepareOrder } from '../api';
import { vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function PackingQueueItem({ o }: { o: OrderSummary }) {
  const { can } = useSession();
  const review = o.payment_review_status === 'REQUIRED';
  return (
    <li key={o.id} className="rounded-xl bg-surface-container-low p-5 md:p-6 flex flex-col gap-5" data-order={o.order_number}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-outline-variant/30"><div className="flex flex-wrap items-center gap-3"><span className="px-3 py-1.5 rounded-lg bg-surface-container font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="receipt_long" className="text-[20px]" />#{o.order_number}</span><Badge value={o.status} />{review && <Badge value="REQUIRED" />}<span className="nx-chip bg-surface-container-highest text-on-surface-variant"><Icon name="check_circle" className="text-[12px]" />Thanh toán mô phỏng đã xác minh</span></div></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 flex flex-col gap-4"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant flex items-center gap-1"><Icon name="inventory_2" className="text-[16px]" />Hiện vật cần nhặt</p><div className="rounded-lg bg-surface-container p-3 flex gap-3"><ProductImage src={o.first_image} alt="" className="w-24 h-24 rounded-lg object-cover" /><div className="min-w-0"><p className="font-label-sm text-label-sm text-outline">Mã SKU: <span className="text-on-surface">{o.first_sku}</span></p><p className="font-headline-sm text-headline-sm line-clamp-1">{o.first_title}</p><p className="font-body-sm text-body-sm text-on-surface-variant">× {o.item_count}</p></div></div>
            <div className="rounded-lg bg-surface-container p-3"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant flex items-center justify-between">Người nhận (che bớt)<Icon name="shield" className="text-[16px] text-tertiary" /></p><p className="font-label-lg text-label-lg mt-2">{o.recipient_name}</p><p className="font-mono text-[12px] text-on-surface-variant">Chi tiết đầy đủ trong hồ sơ đơn</p></div></div>
          <div className="lg:col-span-5 rounded-lg bg-surface-container p-4 flex flex-col gap-2 font-body-sm text-body-sm"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">Phân tích tài chính minh bạch</p><div className="flex justify-between"><span className="text-on-surface-variant">Tiền hàng (snapshot)</span><span className="tabular-nums">{vnd(goodsAmount(o))}</span></div><div className="flex justify-between"><span className="text-on-surface-variant">Cước vận chuyển người mua trả</span><span className="tabular-nums">+ {vnd(o.shipping_fee)}</span></div><div className="flex justify-between border-t border-outline-variant/30 pt-2"><span className="font-label-md text-label-md">Tổng người mua đã thanh toán</span><span className="font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(o.total_amount)}</span></div></div>
          <div className="lg:col-span-3 flex flex-col gap-3"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant flex items-center gap-1"><Icon name="bolt" className="text-[16px]" />Thao tác đơn hàng</p>
            {review ? <Notice tone="error">Chặn bàn giao — cần đối soát thanh toán.</Notice> : <>
              {o.status === 'PAID' && can('ORDER.PREPARE') && <ActionButton refresh={orderEffects(o.id)} className="nx-btn h-12 w-full" icon="inventory" work={() => prepareOrder(o.id)}>Nhặt hàng & đóng gói</ActionButton>}
              {can('SHIPPING.CREATE_SHIPMENT') && !o.tracking_code && <ActionButton refresh={orderEffects(o.id)} className="nx-btn-secondary h-12 w-full" icon="local_shipping" work={() => createLabel(o.id)}>Tạo nhãn vận chuyển mô phỏng</ActionButton>}
              {o.tracking_code ? <p className="font-body-sm text-body-sm text-on-surface-variant">Vận đơn: <span className="font-mono text-primary">{o.tracking_code}</span> — chờ bưu tá tiếp nhận.</p> : null}</>}
            <Link to={'seller/orders/' + o.id} className="nx-btn-ghost justify-center"><Icon name="visibility" className="text-[18px]" />Xem chi tiết đơn</Link></div>
        </div></li>
  );
}
