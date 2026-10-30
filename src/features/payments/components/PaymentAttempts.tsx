import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import { UNRESOLVED } from '../../orders/model';
import type { OrderDetail } from '../../orders/types';
import { reconcilePayment, simulatePayment } from '../api';
import { PaymentMethodChooser } from './PaymentMethodChooser';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';

const METHOD: Record<string, string> = { WALLET: 'Ví NEXUS', SANDBOX: 'VNPAY sandbox', SIMULATED: 'VNPAY mô phỏng (chờ Support)' };

export function PaymentAttempts({ order, buyer }: { order: OrderDetail; buyer: boolean }) {
  const { can } = useSession();
  const review = can('PAYMENT.REVIEW');
  const list = order.payments;
  const open = list.some((p) => UNRESOLVED.includes(p.status));
  const canStart = buyer && can('PAYMENT.START') && order.status === 'AWAITING_PAYMENT' && !open;
  return <div className="mt-5 flex flex-col gap-3" data-testid="payment-attempts">
    <div className="flex items-center justify-between"><h3 className="font-label-lg text-label-lg text-on-surface">Các lần thanh toán</h3><span className="font-label-sm text-label-sm text-outline">Ví NEXUS • VNPAY sandbox • mô phỏng</span></div>
    {!list.length && <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có lần thử thanh toán.</p>}
    {list.map((p, n) => <div key={p.id} className="rounded-lg bg-surface-container p-3 flex flex-col gap-2" data-payment-status={p.status}>
      <div className="flex items-center justify-between gap-2"><span className="font-label-md text-label-md">Lần #{n + 1} · <span className="font-mono text-[11px] text-outline">{p.merchant_reference.slice(0, 22)}</span></span><Badge value={p.status} /></div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{vnd(p.requested_amount)} · {METHOD[p.provider_mode] ?? p.provider_mode} · tạo {time(p.initiated_at)}{p.status === 'UNKNOWN' && p.reconciliation_due_at ? ` · truy vấn lại ${time(p.reconciliation_due_at)}` : ''}</p>
      {p.provider_mode === 'SANDBOX' && <p className="font-body-sm text-body-sm text-on-surface-variant">Cổng VNPAY sandbox: kết quả do VNPAY báo về máy chủ (hoặc hệ thống tự truy vấn khi quá hạn). Không dùng nút mô phỏng.</p>}
      {review && p.provider_mode !== 'SANDBOX' && <div className="flex flex-wrap gap-2">
        {(p.status === 'PENDING' || p.status === 'INITIATED') && <>
          <ActionButton refresh={orderEffects(order.id)} className="nx-btn h-9 px-3" work={() => simulatePayment(p.id, 'SUCCEEDED')}>Mô phỏng thành công</ActionButton>
          <ActionButton refresh={orderEffects(order.id)} className="nx-btn-secondary h-9 px-3" work={() => simulatePayment(p.id, 'FAILED')}>Mô phỏng thất bại</ActionButton>
          <ActionButton refresh={orderEffects(order.id)} className="nx-btn-secondary h-9 px-3" work={() => simulatePayment(p.id, 'UNKNOWN')}>Mất kết nối (chưa rõ)</ActionButton></>}
        {p.status === 'UNKNOWN' && <>
          <ActionButton refresh={orderEffects(order.id)} className="nx-btn h-9 px-3" work={() => reconcilePayment(p.id, 'SUCCEEDED')}>Đối soát: đã thu</ActionButton>
          <ActionButton refresh={orderEffects(order.id)} className="nx-btn-secondary h-9 px-3" work={() => reconcilePayment(p.id, 'FAILED')}>Đối soát: thất bại</ActionButton></>}
        {p.status === 'FAILED' && <ActionButton refresh={orderEffects(order.id)} className="nx-btn-ghost h-9" confirm="Mô phỏng tiền về muộn cho lần đã thất bại? Máy chủ sẽ ghi nhận và mở đối soát nếu cần." work={() => simulatePayment(p.id, 'SUCCEEDED')}>Mô phỏng tiền về muộn</ActionButton>}
      </div>}
    </div>)}
    {canStart && <PaymentMethodChooser order={order} />}
    {buyer && order.status === 'AWAITING_PAYMENT' && open && <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="payment-open-note">Đang có một lần thanh toán chờ kết quả: chưa thể chọn phương thức khác cho đến khi cổng báo kết quả (hoặc hệ thống truy vấn lại và chốt).</p>}
    {buyer && order.status === 'AWAITING_PAYMENT' && !review && list.some((p) => p.status === 'PENDING') && <p className="font-body-sm text-body-sm text-on-surface-variant">Kết quả thanh toán do simulator ký và Support xác nhận (đăng nhập tài khoản support ở tab khác để mô phỏng).</p>}
  </div>;
}
