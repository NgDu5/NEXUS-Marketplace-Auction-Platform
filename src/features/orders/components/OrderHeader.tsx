import type { OrderDetail } from '../types';
import { orderStatusLabel } from '../model';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** Asks the "Khiếu nại, hủy & hoàn tiền" block of the page to open the form that fits the order, and brings it into view. */
const openCaseForm = () => {
  document.getElementById('cases-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  window.dispatchEvent(new Event('nexus:open-case-form'));
};

export function OrderHeader({ o, id, back, buyer, mayCancel }: { o: OrderDetail; id: string; back: string; buyer: boolean; mayCancel: boolean }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
      <div><nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant" aria-label="Breadcrumb"><Link to={back} className="hover:text-primary">{back === 'orders' ? 'Đơn hàng của tôi' : 'Sổ đơn'}</Link>/<span className="text-on-surface">Chi tiết đơn {o.order_number}</span></nav>
        <h1 className="font-headline-lg text-headline-lg text-on-surface mt-2">Hồ sơ đơn hàng #{o.order_number}</h1>
        <div className="flex flex-wrap items-center gap-2 mt-2"><Badge value={o.status} label={orderStatusLabel(o.status)} />{o.payment_review_status === 'REQUIRED' && <Badge value="REQUIRED" />}<span className="nx-chip bg-surface-container-highest text-on-surface-variant">{o.source === 'AUCTION' ? 'Kết quả đấu giá' : 'Mua ngay'}</span></div>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">Tạo lúc {time(o.created_at)}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        {(buyer || !back.startsWith('operations')) && <Link to={`messages/new?kind=ORDER&order=${id}`} className="nx-btn-secondary h-10"><Icon name="chat" className="text-[18px]" />{buyer ? 'Nhắn người bán' : 'Nhắn người mua'}</Link>}
        {buyer && <Link to={`messages/new?kind=SUPPORT&order=${id}`} className="nx-btn-ghost h-10"><Icon name="support_agent" className="text-[18px]" />Hỏi hỗ trợ</Link>}
        {o.invoice != null && <Link to={`orders/${id}/invoice`} className="nx-btn-secondary h-10"><Icon name="print" className="text-[18px]" />Chứng từ giao dịch</Link>}
        {buyer && o.status === 'AWAITING_PAYMENT' && <Link to={`orders/${id}/pay`} className="nx-btn h-10"><Icon name="payments" className="text-[18px]" />Thanh toán</Link>}
        {buyer && ['PAID', 'PREPARING'].includes(o.status) && <button type="button" className="nx-btn-danger h-10" onClick={openCaseForm}><Icon name="cancel" className="text-[18px]" />Yêu cầu hủy đơn</button>}
        {buyer && ['IN_DELIVERY', 'DELIVERED'].includes(o.status) && <button type="button" className="nx-btn-secondary h-10" onClick={openCaseForm}><Icon name="report" className="text-[18px]" />Khiếu nại đơn hàng</button>}
        {(mayCancel || (buyer && o.status === 'AWAITING_PAYMENT')) && <button type="button" className="nx-btn-danger h-10" onClick={() => { const el = document.getElementById('cancel-panel'); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }); }}><Icon name="cancel" className="text-[18px]" />Hủy đơn hàng</button>}
      </div>
    </section>
  );
}
