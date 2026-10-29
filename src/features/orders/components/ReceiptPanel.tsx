import { confirmReceipt, orderEffects } from '../api';
import type { OrderDetail } from '../types';
import { time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Countdown } from '../../../shared/ui/Countdown';
import { Notice } from '../../../shared/ui/Feedback';

export function ReceiptPanel({ o, buyer, seller, mayConfirm }: { o: OrderDetail; buyer: boolean; seller: boolean; mayConfirm: boolean }) {
  if (o.status === 'DELIVERED' && o.receipt_due_at) {
    return <Notice tone="info" title="Đơn đã giao — hãy xác nhận khi nhận được hàng" className="[&>div]:w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p>Giao lúc {time(o.delivered_at)}. {buyer ? <>Nếu không có khiếu nại, đơn tự hoàn tất sau <Countdown deadline={o.receipt_due_at} />.</> : <>Đơn tự hoàn tất sau <Countdown deadline={o.receipt_due_at} /> nếu người mua không khiếu nại.</>}</p>
        {buyer && mayConfirm && <ActionButton icon="task_alt" refresh={orderEffects(o.id)} work={() => confirmReceipt(o.id)} confirm="Xác nhận bạn đã nhận đủ hàng? Sau đó đơn hoàn tất." successText="Đã xác nhận nhận hàng.">Đã nhận hàng</ActionButton>}
      </div>
    </Notice>;
  }
  if (seller && ['PAID', 'PREPARING'].includes(o.status) && o.handoff_due_at) {
    return <Notice tone="warn" title="Hạn bàn giao cho đơn vị vận chuyển"><p>Cần bàn giao trước <Countdown deadline={o.handoff_due_at} /> ({time(o.handoff_due_at)}). Quá hạn, hệ thống mở hồ sơ để nhân viên xử lý và có thể hủy đơn, hoàn tiền cho người mua.</p></Notice>;
  }
  if (o.status === 'COMPLETED') return <Notice tone="ok" title="Đơn đã hoàn tất">{o.completed_at ? 'Hoàn tất lúc ' + time(o.completed_at) + '.' : ''}</Notice>;
  if (o.status === 'REFUNDED') return <Notice tone="info" title="Đơn đã được hoàn tiền">{o.refunded_at ? 'Hoàn tiền lúc ' + time(o.refunded_at) + '.' : ''} {o.payments?.some((p) => p.status === 'SUCCEEDED' && p.provider_mode === 'WALLET') ? ' Khoản hoàn đã được cộng lại vào ví NEXUS (số dư thử nghiệm) của người mua.' : o.payments?.some((p) => p.status === 'SUCCEEDED' && p.provider_mode === 'SANDBOX') ? ' Khoản thu qua VNPAY sandbox được hoàn bằng API hoàn tiền của VNPAY và chỉ ghi nhận khi VNPAY xác nhận (giao dịch thử, không phải sao kê ngân hàng).' : ' Khoản thu cũ do bộ mô phỏng tạo là lịch sử: không có tiền thật được hoàn lại.'}</Notice>;
  return null;
}
