import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { checkReturn, type ReturnCheck } from '../api';
import { orderQuery } from '../../orders/api';
import { returnView } from '../returnView';
import { topupQuery } from '../../wallet/api';
import { topupHelp, topupLabel } from '../../wallet/model';
import { vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function PaymentReturnPage() {
  const [check, setCheck] = useState<ReturnCheck | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    // Read query parameters from both hash (/#/payment-return?vnp_...) and search (/?vnp_...#/payment-return)
    const hashPart = window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '';
    const searchPart = window.location.search ? window.location.search.replace(/^\?/, '') : '';
    const qs = hashPart || searchPart;
    checkReturn(qs).then(setCheck).catch((e: Error) => setError(e));
  }, []);
  const topup = check?.valid && check.flow === 'WALLET_TOPUP';
  return <div className="max-w-2xl mx-auto w-full px-gutter-mobile py-space-xl flex flex-col gap-4" data-testid="payment-return">
    <h1 className="font-headline-lg text-headline-lg">{topup ? 'Kết quả nạp ví' : 'Kết quả thanh toán'}</h1>
    <ErrorMessage error={error} />
    {!check && !error && <p role="status" className="text-on-surface-variant">Đang xác minh kết quả…</p>}
    {check && !check.valid && <Notice tone="error" title="Không xác minh được kết quả">Đường dẫn trả về không hợp lệ hoặc đã bị thay đổi, nên hệ thống không dùng nó. Hãy xem lại trạng thái trong ví hoặc đơn hàng của bạn.</Notice>}
    {check?.valid && (topup ? <TopupResult check={check} /> : <OrderResult check={check} />)}
  </div>;
}

function TopupResult({ check }: { check: ReturnCheck }) {
  const id = check.topup_id ?? '';
  const q = useQuery(topupQuery(id, !!id));
  const t = q.data;
  return <>
    {!t && !q.error && <p role="status" className="text-on-surface-variant">Đang kiểm tra lần nạp…</p>}
    <ErrorMessage error={q.error} />
    {t && <Notice tone={t.status === 'SUCCEEDED' ? 'ok' : t.status === 'FAILED' ? 'warn' : 'info'} title={`${topupLabel(t.status, t.provider_mode)} • ${vnd(t.amount)}`}>{topupHelp(t)}</Notice>}
    <div className="flex gap-3"><Link to="wallet" className="nx-btn">Về ví của tôi</Link><Link to="" className="nx-btn-secondary">Tiếp tục mua sắm</Link></div>
  </>;
}

function OrderResult({ check }: { check: ReturnCheck }) {
  const orderId = check.order_id;
  const order = useQuery({ ...orderQuery(orderId ?? '', 2000, !!orderId) });
  const view = returnView(order.data?.status ?? check.order_status, order.data?.payments, check.outcome);
  return <>
    {view === 'WAITING' && <Notice tone="info" title="Cổng thanh toán báo thành công">Đơn sẽ chuyển sang “Đã thanh toán” ngay khi hệ thống nhận thông báo xác nhận từ cổng (thường vài giây).</Notice>}
    {view === 'PAID' && <Notice tone="ok" title="Thanh toán thành công">Đơn đã được ghi nhận thanh toán và đang được xử lý theo vòng đời đơn (xem trạng thái ở hồ sơ đơn).</Notice>}
    {view === 'REFUNDED' && <Notice tone="info" title="Đơn đã được hoàn tiền">Khoản thanh toán đã được ghi nhận trước đó, sau đó đơn được hoàn tiền. Khoản thu qua VNPAY được hoàn qua cổng VNPAY và chỉ được ghi nhận khi VNPAY xác nhận.</Notice>}
    {view === 'CANCELLED_PAID' && <Notice tone="warn" title="Đơn đã hủy sau khi đã thu tiền">Khoản thanh toán đã được ghi nhận nhưng đơn đã bị hủy; khoản hoàn lại được xử lý theo hồ sơ đơn (xem “Đối soát tài chính”).</Notice>}
    {view === 'CANCELLED_UNPAID' && <Notice tone="info" title="Đơn đã hủy, chưa thu tiền">Đơn đã hủy và hệ thống không ghi nhận khoản thanh toán thành công nào cho đơn này.</Notice>}
    {view === 'GATEWAY_CANCELLED' && <Notice tone="warn" title="Bạn đã hủy thanh toán">Giao dịch bị hủy ở cổng. Đơn vẫn được giữ hàng đến hết hạn thanh toán — bạn có thể thanh toán lại.</Notice>}
    {view === 'FAILED' && <Notice tone="warn" title="Thanh toán chưa hoàn tất">Giao dịch bị từ chối hoặc thất bại. Đơn vẫn được giữ hàng đến hết hạn thanh toán — bạn có thể thử thanh toán lại.</Notice>}
    <div className="flex gap-3">{orderId && <Link to={'orders/' + orderId} className="nx-btn">Xem đơn hàng</Link>}<Link to="orders" className="nx-btn-secondary">Đơn hàng của tôi</Link></div>
  </>;
}
