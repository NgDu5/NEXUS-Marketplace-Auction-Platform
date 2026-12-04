import type { ReactNode } from 'react';
import { orderStatusLabel, tileTone } from '../model';
import type { OrderDetail, PaymentAttempt, Shipment } from '../types';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';

/** One box, one answer: where the order is now and what happens next. The details live in the panels below (payment, shipment, cases). */
export function StateMatrix({ o, pay, ship }: { o: OrderDetail; pay: PaymentAttempt | undefined; ship: Shipment | null }) {
  let title = orderStatusLabel(o.status);
  let code: string = o.status;
  let icon = 'receipt_long';
  let note: ReactNode;

  switch (o.status) {
    case 'CANCELLED':
      icon = 'cancel';
      note = o.cancel_reason || 'Đơn hàng đã được hủy.';
      break;
    case 'REFUNDED':
      icon = 'currency_exchange';
      note = 'Đơn hàng đã được hoàn tiền.';
      break;
    case 'COMPLETED':
      icon = 'task_alt';
      note = 'Đơn hàng đã hoàn tất.';
      break;
    case 'DELIVERED':
      icon = 'inventory_2';
      note = 'Hàng đã được giao. Đang chờ xác nhận nhận hàng hoặc kết thúc thời hạn bảo vệ người mua.';
      break;
    case 'IN_DELIVERY':
      icon = 'local_shipping';
      if (ship?.delivery_status === 'DELIVERY_FAILED') {
        title = 'Giao hàng chưa thành công';
        code = 'DELIVERY_FAILED';
        note = 'Đơn vị vận chuyển ghi nhận giao hàng thất bại. Đơn đang chờ xử lý giao lại.';
      } else {
        note = 'Đơn hàng đã được bàn giao cho đơn vị vận chuyển và đang trên đường giao.';
      }
      break;
    case 'PAID':
    case 'PREPARING':
      icon = 'package_2';
      note = ship?.request_status === 'SUCCEEDED'
        ? 'Đã thanh toán và tạo vận đơn. Người bán đang chuẩn bị bàn giao hàng.'
        : 'Đã thanh toán. Người bán đang chuẩn bị hàng để giao cho đơn vị vận chuyển.';
      break;
    default:
      icon = 'payments';
      if (pay && ['INITIATED', 'PENDING', 'UNKNOWN'].includes(pay.status)) {
        title = 'Đang xác minh thanh toán';
        code = 'PENDING';
        note = 'Hệ thống đang chờ kết quả thanh toán chính thức. Vui lòng không thanh toán lại khi chưa có kết quả.';
      } else {
        note = <>{pay?.status === 'FAILED' ? 'Lần thanh toán vừa rồi chưa thành công. ' : ''}Vui lòng hoàn tất thanh toán. Hạn thanh toán: <Countdown deadline={o.payment_due_at} /></>;
      }
  }

  if (o.payment_review_status === 'REQUIRED' && !['CANCELLED', 'REFUNDED', 'COMPLETED'].includes(o.status)) {
    title = 'Chờ đối soát thanh toán';
    code = 'REQUIRED';
    icon = 'fact_check';
    note = ['IN_DELIVERY', 'DELIVERED'].includes(o.status)
      ? 'Thanh toán cần được kiểm tra. Bộ phận hỗ trợ đang đối soát khoản thanh toán của đơn hàng.'
      : 'Thanh toán cần được kiểm tra. Đơn hàng tạm dừng bàn giao cho tới khi đối soát hoàn tất.';
  }

  return <section aria-labelledby="order-status-heading">
    <h2 id="order-status-heading" className="font-headline-sm text-headline-sm flex items-center gap-2 mb-3"><Icon name="hub" className="text-primary" />Trạng thái đơn</h2>
    <div className="rounded-xl bg-surface-container-low border border-white/10 p-5 sm:p-6 flex items-start gap-4" role="status" aria-live="polite" aria-atomic="true" data-testid="order-state">
      <span className={`shrink-0 w-12 h-12 rounded-full bg-white/5 flex items-center justify-center ${tileTone(code)}`}><Icon name={icon} className="text-[24px]" /></span>
      <div className="min-w-0 flex flex-col gap-2"><p className={`font-headline-sm text-headline-sm ${tileTone(code)}`}>{title}</p><div className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{note}</div></div>
    </div>
  </section>;
}
