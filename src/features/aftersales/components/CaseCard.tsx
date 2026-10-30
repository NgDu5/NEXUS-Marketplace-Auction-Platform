import { acceptCancel, CASE_STATUS, CASE_TYPE, caseKeys, respondToCase, RETURN_STATUS, returnReceived, returnShipped, type CaseSummary } from '../api';
import { orderEffects } from '../../orders/api';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

export type CaseViewer = 'buyer' | 'seller';

const effects = (orderId: string) => [caseKeys.all, ...orderEffects(orderId)];

export function CaseCard({ c, viewer, can }: { c: CaseSummary; viewer: CaseViewer; can: (permission: string) => boolean }) {
  const open = c.status !== 'RESOLVED';
  return <li className="rounded-xl bg-surface-container p-4 flex flex-col gap-2" data-case-type={c.case_type} data-case-status={c.status}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-label-lg text-label-lg">{CASE_TYPE[c.case_type]}</strong><Badge value={c.status} label={CASE_STATUS[c.status]} />
      {c.return_status && <span className="nx-chip">{RETURN_STATUS[c.return_status]}</span>}{c.overdue && <span className="nx-chip bg-error-container/30 text-error">Quá hạn xử lý</span>}</div>
    <p className="font-body-sm text-body-sm whitespace-pre-line">{c.summary}</p>
    <p className="font-label-sm text-label-sm text-outline">Mở {time(c.opened_at)}{c.due_at && open ? ' • Hạn ' + time(c.due_at) : ''}{c.decision ? ' • Quyết định: ' + c.decision : ''}</p>
    {open && viewer === 'buyer' && c.return_status === 'REQUESTED' && <ReasonAction icon="local_shipping" refresh={effects(c.order_id)} work={(t) => returnShipped(c.id, t)} placeholder="Đơn vị vận chuyển, mã vận đơn trả hàng…" submitLabel="Xác nhận đã gửi trả">Tôi đã gửi trả hàng</ReasonAction>}
    {open && viewer === 'seller' && can('CASE.RESPOND') && <div className="flex flex-wrap gap-2 items-start">
      {c.status !== 'AWAITING_RETURN' && <ReasonAction icon="reply" refresh={effects(c.order_id)} work={(t) => respondToCase(c.id, t)} placeholder="Phản hồi của người bán (người mua và nhân viên sẽ đọc)" submitLabel="Gửi phản hồi">Phản hồi</ReasonAction>}
      {c.case_type === 'CANCEL_REQUEST' && c.status !== 'AWAITING_RETURN' && <ReasonAction icon="check" className="nx-btn" refresh={effects(c.order_id)} work={(t) => acceptCancel(c.id, t)} placeholder="Ghi chú khi đồng ý hủy đơn" submitLabel="Đồng ý hủy & hoàn tiền">Đồng ý hủy đơn</ReasonAction>}
      {c.return_status === 'SHIPPED_BACK' && <ReasonAction icon="inventory" className="nx-btn" refresh={effects(c.order_id)} work={(t) => returnReceived(c.id, t)} placeholder="Tình trạng hàng nhận lại" submitLabel="Xác nhận đã nhận hàng trả">Đã nhận hàng trả</ReasonAction>}
    </div>}
  </li>;
}
