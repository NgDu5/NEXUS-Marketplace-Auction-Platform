import type { OrderSummary } from '../../orders/types';
import { big, vnd } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Link } from '../../../shared/ui/Link';
import { Notice } from '../../../shared/ui/Feedback';
import { winPaymentState } from '../../reputation/model';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function WinCard({ o }: { o: OrderSummary }) {
  const state = winPaymentState(o);
  return <li key={o.id} className="rounded-xl bg-surface-container-low overflow-hidden flex flex-col">
        <div className="relative aspect-[16/9]"><ProductImage src={o.first_image} alt={o.first_title ?? ''} className="w-full h-full object-cover" /><span className="absolute top-3 left-3"><Badge value={o.status} /></span><span className="absolute top-3 right-3 nx-chip bg-surface-dim/90 text-on-surface">{o.order_number}</span></div>
        <div className="p-5 flex flex-col gap-3 flex-1"><p className="font-label-sm text-label-sm uppercase text-outline">Người bán {o.seller_name_snapshot}</p><h2 className="font-headline-md text-headline-md">{o.first_title}</h2>
          <dl className="grid grid-cols-2 gap-2 rounded-lg bg-surface-container p-4 font-body-sm text-body-sm"><dt className="text-on-surface-variant">Giá chốt thắng</dt><dd className="text-right tabular-nums">{vnd(big(o.total_amount) - big(o.shipping_fee))}</dd><dt className="text-on-surface-variant">Cước khóa</dt><dd className="text-right tabular-nums">{vnd(o.shipping_fee)}</dd><dt className="font-label-md text-label-md">Tổng cần thanh toán</dt><dd className="text-right font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(o.total_amount)}</dd></dl>
          {o.status === 'AWAITING_PAYMENT' ? <div className="rounded-lg border border-primary/30 bg-primary/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><p className="font-label-sm text-label-sm uppercase text-primary">Hạn thanh toán (tính từ lúc có kết quả)</p><Countdown deadline={o.payment_due_at} className="font-headline-md text-headline-md text-on-surface" />{state === 'RECONCILING' && <Notice tone="info" className="mt-2"><span data-testid="win-reconciling">Thanh toán của bạn đang được đối soát. Hệ thống chưa tính quá hạn hay trừ điểm cho đến khi có kết quả xác thực.</span></Notice>}{state === 'OVERDUE' && <Notice tone="warn" className="mt-2"><span data-testid="win-overdue">Đã quá hạn. Hệ thống sẽ kiểm tra thanh toán trước khi hủy đơn; nếu không có khoản nào đang xử lý, đơn bị hủy và bị trừ 10 điểm uy tín.</span></Notice>}<p className="font-body-sm text-body-sm text-on-surface-variant">Thanh toán gần nhất: {o.payment_status ? <Badge value={o.payment_status} /> : 'chưa có'}</p></div><button type="button" className="nx-btn h-11" onClick={() => go(`orders/${o.id}/pay`)}>Thanh toán đơn thắng</button></div>
            : <Link to={'orders/' + o.id} className="nx-btn-secondary h-11">Xem đơn kết quả</Link>}
        </div></li>;
}
