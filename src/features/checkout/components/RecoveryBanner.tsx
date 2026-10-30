import { useEffect, useRef } from 'react';
import { ApiError } from '../../../shared/api/client';
import type { PendingCheckout } from '../hooks/usePendingCheckout';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function RecoveryBanner({ p, auto }: { p: PendingCheckout; auto: boolean }) {
  const started = useRef(false);
  useEffect(() => { if (auto && p.op && !started.current) { started.current = true; void p.recover(); } }, [auto, p]);
  if (!p.op) return null;
  const unknown = p.error instanceof ApiError && (p.error.outcomeUnknown || p.error.status >= 500);
  return <div className="mb-6 rounded-xl border border-primary/40 bg-primary/10 p-4 flex flex-col gap-3" role="alert" data-testid="checkout-recovery">
    <div className="flex items-start gap-3"><Icon name="sync_problem" className="text-primary text-[24px]" /><div><p className="font-label-lg text-label-lg text-on-surface">Yêu cầu đặt đơn trước chưa xác nhận kết quả</p><p className="font-body-sm text-body-sm text-on-surface-variant">Phản hồi đã bị mất (mất mạng/hết thời gian chờ hoặc tải lại trang). Hệ thống kiểm tra lại bằng đúng khóa và nội dung cũ, nên chỉ có tối đa một đơn được tạo. Tạo từ {new Date(p.op.createdAt).toLocaleString('vi-VN')}.</p></div></div>
    {p.state === 'checking' && <p className="font-body-sm text-body-sm text-primary flex items-center gap-2" role="status"><span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />Đang kiểm tra kết quả đặt đơn…</p>}
    {p.error && <ErrorMessage error={p.error} />}
    <div className="flex flex-wrap gap-2">
      <button type="button" className="nx-btn h-10" disabled={p.state === 'checking'} onClick={() => void p.recover()}><Icon name="refresh" className="text-[18px]" />Kiểm tra lại kết quả</button>
      {p.error && !unknown && <button type="button" className="nx-btn-secondary h-10" onClick={p.discard}>Bỏ yêu cầu bị từ chối</button>}
      <Link to="orders" className="nx-btn-ghost h-10">Xem đơn của tôi</Link>
    </div>
  </div>;
}
