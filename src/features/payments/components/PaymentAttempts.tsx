import { useState } from 'react';
import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import { UNRESOLVED } from '../../orders/model';
import type { OrderDetail } from '../../orders/types';
import { resumePayment } from '../api';
import { PaymentMethodChooser } from './PaymentMethodChooser';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';

const METHOD: Record<string, string> = { WALLET: 'Ví NEXUS', SANDBOX: 'VNPAY sandbox', SIMULATED: 'Lịch sử mô phỏng cũ' };

export function PaymentAttempts({ order, buyer }: { order: OrderDetail; buyer: boolean }) {
  const { can } = useSession();
  const list = order.payments;
  // an old simulated attempt is history: the server ignores it, so it must not block the chooser or the resume either
  const open = list.some((p) => p.provider_mode !== 'SIMULATED' && UNRESOLVED.includes(p.status));
  const [redirecting, setRedirecting] = useState(false);
  const canResume = buyer && can('PAYMENT.START') && order.status === 'AWAITING_PAYMENT';
  const canStart = buyer && can('PAYMENT.START') && order.status === 'AWAITING_PAYMENT' && !open;
  return <div className="mt-5 flex flex-col gap-3" data-testid="payment-attempts">
    <div className="flex items-center justify-between"><h3 className="font-label-lg text-label-lg text-on-surface">Các lần thanh toán</h3><span className="font-label-sm text-label-sm text-outline">Ví NEXUS • VNPAY sandbox</span></div>
    {!list.length && <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có lần thử thanh toán.</p>}
    {list.map((p, n) => <div key={p.id} className="rounded-lg bg-surface-container p-3 flex flex-col gap-2" data-payment-status={p.status}>
      <div className="flex items-center justify-between gap-2"><span className="font-label-md text-label-md">Lần #{n + 1} · <span className="font-mono text-[11px] text-outline">{p.merchant_reference.slice(0, 22)}</span></span><Badge value={p.status} /></div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{vnd(p.requested_amount)} · {METHOD[p.provider_mode] ?? p.provider_mode} · tạo {time(p.initiated_at)}{p.status === 'UNKNOWN' && p.reconciliation_due_at ? ` · truy vấn lại ${time(p.reconciliation_due_at)}` : ''}</p>
      {p.provider_mode === 'SANDBOX' && <p className="font-body-sm text-body-sm text-on-surface-variant">Cổng VNPAY sandbox: kết quả do VNPAY báo về máy chủ (IPN) hoặc máy chủ tự truy vấn khi quá hạn; trang trả về của trình duyệt chỉ để hiển thị.</p>}
      {canResume && p.provider_mode === 'SANDBOX' && p.status === 'PENDING' && <ActionButton refresh={orderEffects(order.id)} className="nx-btn h-10" icon="open_in_new" successText={null}
        work={async () => { const again = await resumePayment(p.id); if (again.payment_url) { setRedirecting(true); window.location.assign(again.payment_url); } }}>Tiếp tục thanh toán VNPAY (lần #{n + 1})</ActionButton>}
      {p.provider_mode === 'SIMULATED' && <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="simulated-history">Lần thử cũ do bộ mô phỏng tạo: chỉ là lịch sử, không có tiền thật và không còn cách xác nhận. Hãy thanh toán qua VNPAY sandbox.</p>}
    </div>)}
    {redirecting && <p role="status" className="font-body-sm text-body-sm text-on-surface-variant">Đang mở lại cổng thanh toán VNPAY…</p>}
    {canStart && <PaymentMethodChooser order={order} />}
    {buyer && order.status === 'AWAITING_PAYMENT' && open && <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="payment-open-note">Đang có một lần thanh toán chờ kết quả: chưa thể chọn phương thức khác cho đến khi cổng báo kết quả (hoặc hệ thống truy vấn lại và chốt).</p>}
  </div>;
}
