import { kindOf } from '../model';
import type { ExceptionRow } from '../types';
import { labels } from '../../../shared/lib/labels';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function ExceptionItem({ e }: { e: ExceptionRow }) {
  const kinds = kindOf(e);
  return (
    <li key={e.id} className="rounded-xl bg-surface-container-low p-5 grid grid-cols-1 lg:grid-cols-12 gap-4" data-exception={e.order_number}>
        <div className="lg:col-span-5"><div className="flex flex-wrap gap-2 mb-2">{kinds.includes('review') && <span className="nx-chip bg-error-container text-on-error-container">Cần đối soát</span>}{kinds.includes('payment') && <span className="nx-chip bg-primary/20 text-primary">Thanh toán chưa rõ</span>}{kinds.includes('label') && <span className="nx-chip bg-secondary-container/60 text-secondary">Vận đơn bất thường</span>}{kinds.includes('delivery') && <span className="nx-chip bg-error-container/40 text-error">Giao thất bại</span>}</div><h3 className="font-headline-sm text-headline-sm">Đơn {e.order_number}</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Trạng thái đơn: {labels[e.status]}</p></div>
        <div className="lg:col-span-4 rounded-lg bg-surface-container p-3 grid grid-cols-2 gap-2 font-body-sm text-body-sm"><span className="text-outline">Thanh toán</span><span>{e.payment_status ? <Badge value={e.payment_status} /> : '—'}</span><span className="text-outline">Đối soát</span><span><Badge value={e.payment_review_status} /></span><span className="text-outline">Vận đơn</span><span>{e.request_status ? <Badge value={e.request_status} /> : '—'}</span><span className="text-outline">Giao hàng</span><span>{e.delivery_status ? <Badge value={e.delivery_status} /> : '—'}</span></div>
        <div className="lg:col-span-3 flex flex-col gap-2 justify-center"><Link to={'operations/orders/' + e.id} className="nx-btn h-11"><Icon name="manage_search" className="text-[18px]" />Xem hồ sơ & đối soát</Link><p className="font-label-sm text-label-sm text-outline text-center">Lịch sử sự kiện trong hồ sơ đơn</p></div></li>
  );
}
