import { useState } from 'react';
import { NextStep, Facts } from './CaseParts';
import { PartyCaseView } from './PartyCaseView';
import { Icon } from '../../../shared/ui/Icon';
import { acceptCancel, CASE_STATUS, CASE_TYPE, caseKeys, DECISION, RETURN_STATUS, returnReceived, returnShipped, type CaseSummary } from '../api';
import { orderEffects } from '../../orders/api';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Link } from '../../../shared/ui/Link';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

export type CaseViewer = 'buyer' | 'seller';

const effects = (orderId: string) => [caseKeys.all, ...orderEffects(orderId)];

/**
 * One case as its buyer or seller reads it, in four short layers: what it is and where it stands (title, status), what to do next (one sentence), the facts (order, dates, result), and only then the buttons.
 * The full text of both sides and the photos open under "Xem chi tiết hồ sơ và ảnh", so the list stays easy to scan.
 */
export function CaseCard({ c, viewer, can, showOrder = false }: { c: CaseSummary; viewer: CaseViewer; can: (permission: string) => boolean; showOrder?: boolean }) {
  const open = c.status !== 'RESOLVED';
  const [more, setMore] = useState(false);
  return <li className="rounded-xl bg-surface-container p-4 sm:p-5 flex flex-col gap-3" data-case-type={c.case_type} data-case-status={c.status}>
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{CASE_TYPE[c.case_type]}</strong><Badge value={c.status} label={CASE_STATUS[c.status]} />
          {c.return_status && <span className="nx-chip">{RETURN_STATUS[c.return_status]}</span>}{c.overdue && <span className="nx-chip bg-error-container/30 text-error">Quá hạn xử lý</span>}</div>
        <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">{c.summary}</p>
      </div>
      {showOrder && <Link to={'orders/' + c.order_id} className="nx-btn-ghost h-9 px-3 shrink-0">Xem đơn #{c.order_number}</Link>}
    </div>
    <NextStep c={c} viewer={viewer} />
    <Facts items={[['Mở lúc', time(c.opened_at)], ['Hạn xử lý', c.due_at && open ? time(c.due_at) : null], ['Quyết định', c.decision && DECISION[c.decision] ? DECISION[c.decision] : null]]} />
    <div className="flex flex-wrap items-start gap-2 border-t border-outline-variant/30 pt-3">
      <button type="button" className="nx-btn-ghost h-9 px-3" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Thu gọn hồ sơ' : 'Xem chi tiết hồ sơ và ảnh'}</button>
      {open && viewer === 'buyer' && c.return_status === 'REQUESTED' && <ReasonAction icon="local_shipping" refresh={effects(c.order_id)} work={(t) => returnShipped(c.id, t)} placeholder="Đơn vị vận chuyển, mã vận đơn trả hàng…" submitLabel="Xác nhận đã gửi trả">Tôi đã gửi trả hàng</ReasonAction>}
      {open && viewer === 'seller' && can('CASE.RESPOND') && <>
        {c.status !== 'AWAITING_RETURN' && !more && <button type="button" className="nx-btn-secondary" onClick={() => setMore(true)}><Icon name="reply" className="text-[18px]" />Phản hồi kèm ảnh</button>}
        {c.case_type === 'CANCEL_REQUEST' && c.status !== 'AWAITING_RETURN' && <ReasonAction icon="check" className="nx-btn" refresh={effects(c.order_id)} work={(t) => acceptCancel(c.id, t)} placeholder="Ghi chú khi đồng ý hủy đơn" submitLabel="Đồng ý hủy & hoàn tiền">Đồng ý hủy đơn</ReasonAction>}
        {c.return_status === 'SHIPPED_BACK' && <ReasonAction icon="inventory" className="nx-btn" refresh={effects(c.order_id)} work={(t) => returnReceived(c.id, t)} placeholder="Tình trạng hàng nhận lại" submitLabel="Xác nhận đã nhận hàng trả">Đã nhận hàng trả</ReasonAction>}
      </>}
    </div>
    {more && <PartyCaseView id={c.id} viewer={viewer} canRespond={viewer === 'seller' && can('CASE.RESPOND')} />}
  </li>;
}
