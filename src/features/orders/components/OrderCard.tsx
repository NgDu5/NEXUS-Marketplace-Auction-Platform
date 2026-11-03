import { useCountdown } from '../../../shared/hooks/useCountdown';
import { goodsAmount } from '../model';
import type { OrderListView, OrderSummary } from '../types';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function OrderCard({ o, view }: { o: OrderSummary; view: OrderListView }) {
  const id = o.id;
  const goods = goodsAmount(o);
  const awaiting = o.status === 'AWAITING_PAYMENT';
  const countdown = useCountdown(o.payment_due_at);
  const urgent = awaiting && countdown.ms < 6 * 3600_000;
  return <li className="rounded-xl bg-surface-container-low overflow-hidden" data-order={o.order_number}>
    {awaiting && <div className={`h-1 ${urgent ? 'bg-gradient-to-r from-primary via-error to-error' : 'bg-gradient-to-r from-primary to-primary-container'}`} />}
    <div className="p-5 md:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-label-md text-label-md"><Link to={'orders/' + id} className="font-headline-sm text-headline-sm text-primary hover:underline">{o.order_number}</Link><span className="text-outline">•</span><span className={`px-2 py-0.5 rounded font-label-sm text-label-sm ${o.source === 'AUCTION' ? 'bg-secondary-container/60 text-secondary' : 'bg-surface-container-highest text-on-surface-variant'}`}>{o.source === 'AUCTION' ? 'Đơn kết quả đấu giá' : 'Mua ngay giá cố định'}</span><span className="text-outline">•</span><span className="flex items-center gap-1 text-on-surface"><Icon name="storefront" className="text-[16px] text-primary" />{o.seller_name_snapshot}</span>{view !== 'buy' && <span className="text-on-surface-variant">· Người nhận {o.recipient_name}</span>}</div>
        <div className="flex flex-wrap items-center gap-2"><Badge value={o.status} />{o.payment_review_status === 'REQUIRED' && <Badge value="REQUIRED" />}{o.delivery_status ? <Badge value={o.delivery_status} /> : null}</div>
      </div>
      {awaiting && <div className={`rounded-lg px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 ${urgent ? 'bg-error-container/30 border border-error/30' : 'bg-primary/10 border border-primary/30'}`}>
        <div className="flex items-start gap-3"><Icon name="timer" className={urgent ? 'text-error' : 'text-primary'} /><div><p className="font-label-lg text-label-lg text-on-surface flex flex-wrap items-center gap-2">Hạn thanh toán: <Countdown deadline={o.payment_due_at} className="px-2 py-0.5 rounded bg-surface-container-lowest text-primary" /></p><p className="font-body-sm text-body-sm text-on-surface-variant">Quá hạn mà không có thanh toán đang xử lý, máy chủ tự hủy đơn và nhả hàng giữ một lần. Thanh toán chưa rõ kết quả không bị hủy.</p></div></div>
        {view === 'buy' && <Link to={`orders/${id}/pay`} className="nx-btn h-11 shrink-0 uppercase tracking-wider"><Icon name="payments" className="text-[18px]" />Thanh toán mô phỏng</Link>}
      </div>}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 flex gap-4"><Link to={'orders/' + id} className="w-28 h-28 rounded-lg overflow-hidden bg-surface-container-lowest shrink-0 relative"><ProductImage src={o.first_image} alt={o.first_title ?? ''} className="w-full h-full object-cover" /><span className="absolute bottom-1 right-1 px-1.5 rounded bg-surface-dim/90 font-label-sm text-label-sm">{o.source === 'AUCTION' ? 'ĐẤU GIÁ' : 'MUA NGAY'}</span></Link>
          <div className="min-w-0"><p className="font-label-sm text-label-sm uppercase text-outline">Mã hiện vật: {o.first_sku}</p><h3 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-on-surface">{o.first_title}</h3><p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Số lượng: {String(o.item_count).padStart(2, '0')} · Tạo lúc {time(o.created_at)}</p></div></div>
        <dl className="lg:col-span-4 rounded-lg bg-surface-container p-4 flex flex-col gap-1.5 font-body-sm text-body-sm"><div className="flex justify-between"><dt className="text-on-surface-variant">{o.source === 'AUCTION' ? 'Giá chốt thắng' : 'Tiền hàng'}:</dt><dd className="tabular-nums">{vnd(goods)}</dd></div><div className="flex justify-between"><dt className="text-on-surface-variant">Vận chuyển mô phỏng:</dt><dd className="tabular-nums">{vnd(o.shipping_fee)}</dd></div><div className="flex justify-between items-baseline border-t border-outline-variant/30 pt-2 mt-1"><dt className="font-label-md text-label-md uppercase text-on-surface-variant">{o.status === 'AWAITING_PAYMENT' || o.status === 'CANCELLED' ? 'Tổng thanh toán' : 'Đã thanh toán'}:</dt><dd className="font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(o.total_amount)}</dd></div></dl>
      </div>
      <div className="rounded-lg bg-surface-container-lowest px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-2">{o.tracking_code ? <><Icon name="near_me" className="text-[16px] text-secondary" />Vận đơn mô phỏng: <span className="font-mono text-primary">{o.tracking_code}</span></> : o.status === 'PAID' || o.status === 'PREPARING' ? <><Icon name="inventory_2" className="text-[16px] text-tertiary" />Người bán đang chuẩn bị hàng</> : o.status === 'CANCELLED' ? <><Icon name="block" className="text-[16px]" />Đơn đã hủy — hàng giữ đã nhả</> : <><Icon name="info" className="text-[16px]" />Thanh toán gần nhất: {o.payment_status ? <Badge value={o.payment_status} /> : 'chưa có'}</>}</p>
        <div className="flex items-center gap-2">{view === 'sell' && (o.status === 'PAID' || o.status === 'PREPARING') && <Link to={'seller/orders/' + id} className="nx-btn-secondary h-9 px-3">Chuẩn bị & vận đơn</Link>}<Link to={(view === 'sell' ? 'seller/orders/' : view === 'operations' ? 'operations/orders/' : 'orders/') + id} className="nx-btn-ghost">Xem chi tiết đơn<Icon name="chevron_right" className="text-[18px]" /></Link></div>
      </div>
    </div>
  </li>;
}
