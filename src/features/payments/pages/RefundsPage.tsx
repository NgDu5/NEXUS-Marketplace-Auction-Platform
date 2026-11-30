import { useState } from 'react';
import { useQuery, type QueryKey } from '@tanstack/react-query';
import { approveRefund, closeRefundByHand, EVIDENCE_KIND, refundsQuery, reviewKeys, type EvidenceKind, type RefundRow } from '../api';
import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import { CASE_TYPE, DECISION, type CaseType } from '../../aftersales/api';
import { DocumentPhotos } from '../../catalog/components/DocumentPhotos';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton, ActionForm } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const TABS: [string, string][] = [['REQUESTED', 'Chờ duyệt'], ['PROCESSING', 'VNPAY đang xử lý'], ['UNKNOWN', 'Chưa rõ kết quả'], ['SUCCEEDED', 'Đã hoàn'], ['FAILED', 'Thất bại'], ['', 'Tất cả']];
const PROVIDER: Record<string, string> = { SANDBOX: 'VNPAY', WALLET: 'Ví NEXUS', SIMULATED: 'Giao dịch cũ' };
const STATUS: Record<string, string> = { REQUESTED: 'Chờ duyệt', PROCESSING: 'VNPAY đang xử lý', SUCCEEDED: 'Đã hoàn', FAILED: 'Thất bại', UNKNOWN: 'Chưa rõ' };
/** Why the money goes back. Orders cancelled before handoff were never delivered, so those two refunds run by themselves; the rest wait for an administrator. */
const REASON: Record<string, string> = { ORDER_CANCELLED: 'Hủy đơn trước khi giao', SELLER_UNAVAILABLE: 'Người bán không còn bán', COMPLAINT: 'Khiếu nại sau giao', DELIVERY_FAILED: 'Giao hàng thất bại', EXTRA_CAPTURE: 'Thu thừa', LATE_CAPTURE: 'Thu sau khi hủy' };
const AUTOMATIC = new Set(['ORDER_CANCELLED', 'SELLER_UNAVAILABLE']);

export function RefundsPage() {
  const [status, setStatus] = useState('REQUESTED');
  const q = useQuery(refundsQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Duyệt hoàn tiền" lead="Quản trị viên chỉ duyệt khoản hoàn sau khi hàng đã giao (khiếu nại, giao hàng thất bại) và khoản hoàn do đối soát thanh toán. Người yêu cầu không được tự duyệt. Đơn hủy khi hàng chưa rời người bán được hoàn tự động ngay sau quyết định của nhân viên hoặc người bán, không cần duyệt (xem ở tab Đã hoàn, có nhãn Tự động). Khoản được duyệt cộng ngay vào ví NEXUS của người mua. Khoản đã gửi tới VNPAY vẫn chỉ đổi kết quả theo phản hồi VNPAY đã xác thực. Riêng khoản ở trạng thái Chưa rõ kết quả mới được đóng thủ công, phải có bằng chứng bằng văn bản và do một quản trị viên khác người yêu cầu và người duyệt." />
    <div className="flex flex-wrap gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k || 'all'} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có khoản hoàn nào.">
      <ul className="flex flex-col gap-3" data-testid="refund-list">{rows.map((r) => <RefundItem key={r.id} r={r} />)}</ul>
    </QueryState>
  </>;
}

function RefundItem({ r }: { r: RefundRow }) {
  const refresh = [reviewKeys.refunds, ...orderEffects(r.order_id)];
  return <li className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2" data-refund-order={r.order_number}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm tabular-nums">{vnd(r.amount)}</strong><Badge value={r.status} label={STATUS[r.status]} /><Link to={'operations/orders/' + r.order_id} className="text-primary hover:underline">Đơn #{r.order_number}</Link><span className="nx-chip" data-testid="refund-reason">{REASON[r.reason_code] ?? r.reason_code}</span>{AUTOMATIC.has(r.reason_code) && !r.approved_by && r.status !== 'REQUESTED' && <span className="nx-chip bg-secondary-container/50 text-secondary" data-testid="refund-automatic">Tự động</span>}{r.provider_mode && <span className="nx-chip" data-testid="refund-provider">{PROVIDER[r.provider_mode]}</span>}</div>
    <p className="font-label-sm text-label-sm text-outline">Yêu cầu {time(r.requested_at)}{r.processed_at ? ' • Xử lý ' + time(r.processed_at) : ''}{r.failure_note ? ' • ' + r.failure_note : ''}</p>
    {(r.buyer_name || r.case_type) && <dl className="rounded-lg bg-surface-container p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 font-body-sm text-body-sm" data-testid="refund-context">
      <div className="flex gap-2"><dt className="text-outline">Người mua:</dt><dd>{r.buyer_name}</dd></div>
      <div className="flex gap-2"><dt className="text-outline">Người bán:</dt><dd>{r.seller_name}</dd></div>
      {r.requested_by_name && <div className="flex gap-2"><dt className="text-outline">Người yêu cầu hoàn:</dt><dd>{r.requested_by_name}</dd></div>}
      {r.case_type && <div className="flex gap-2"><dt className="text-outline">Hồ sơ:</dt><dd>{CASE_TYPE[r.case_type as CaseType] ?? r.case_type}</dd></div>}
      {r.case_detail && <div className="sm:col-span-2 flex gap-2"><dt className="text-outline shrink-0">Người mua nói:</dt><dd>{r.case_detail}</dd></div>}
      {r.decision && <div className="sm:col-span-2 flex gap-2"><dt className="text-outline shrink-0">Quyết định của nhân viên:</dt><dd>{DECISION[r.decision] ?? r.decision}{r.decision_note ? ' — ' + r.decision_note : ''}</dd></div>}
      {!!r.evidence?.length && <div className="sm:col-span-2 flex flex-col gap-1"><dt className="text-outline">Ảnh bằng chứng của hồ sơ ({r.evidence.length}):</dt><dd><DocumentPhotos photos={r.evidence} size="size-16" /></dd></div>}
      {r.case_id && <div className="sm:col-span-2"><Link to={'operations/cases?case=' + r.case_id} className="text-primary hover:underline">Mở hồ sơ liên quan</Link></div>}
    </dl>}
    <div className="flex flex-wrap gap-2">
      {r.status === 'REQUESTED' && <ActionButton icon="check" refresh={refresh} work={() => approveRefund(r.id)} confirm="Duyệt hoàn tiền? Số tiền được cộng vào ví NEXUS của người mua ngay và chỉ được cộng một lần." successText="Đã duyệt hoàn tiền; kết quả hiện trong danh sách.">Duyệt hoàn tiền</ActionButton>}
      {(r.status === 'PROCESSING' || r.status === 'UNKNOWN') && r.provider_mode === 'SANDBOX' && <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="refund-open-note">Yêu cầu đã gửi tới VNPAY và không bao giờ được gửi lại. Khoản hoàn chỉ chuyển sang "Đã hoàn" khi VNPAY trả kết quả cuối đã xác thực; trong lúc đó đơn và tiền người bán vẫn được giữ.</p>}
    </div>
    {r.status === 'UNKNOWN' && r.provider_mode === 'SANDBOX' && !r.manual_closure && <ManualClose r={r} refresh={refresh} />}
    {r.manual_closure && <dl className="rounded-lg bg-surface-container p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 font-body-sm text-body-sm" data-testid="refund-manual-closure">
      <div className="sm:col-span-2 font-label-md text-label-md">Đã đóng thủ công: {r.manual_closure.outcome === 'SUCCEEDED' ? 'VNPAY đã hoàn tiền' : 'VNPAY không có khoản hoàn'}</div>
      <div className="flex gap-2"><dt className="text-outline">Người đóng:</dt><dd>{r.manual_closure.closed_by_name ?? '—'}</dd></div>
      <div className="flex gap-2"><dt className="text-outline">Lúc:</dt><dd>{time(r.manual_closure.closed_at)}</dd></div>
      <div className="flex gap-2"><dt className="text-outline">Bằng chứng:</dt><dd>{EVIDENCE_KIND[r.manual_closure.evidence_kind]} · {r.manual_closure.evidence_ref}</dd></div>
      <div className="sm:col-span-2 flex gap-2"><dt className="text-outline shrink-0">Ghi chú:</dt><dd>{r.manual_closure.note}</dd></div>
    </dl>}
  </li>;
}

/**
 * The only way to settle a VNPAY refund that never got an authentic answer. It rests on written evidence and a second administrator: the person who requested or approved the refund cannot close it, and the
 * server refuses "no refund" on the strength of a portal screen alone. Nothing is sent to VNPAY.
 */
function ManualClose({ r, refresh }: { r: RefundRow; refresh: readonly QueryKey[] }) {
  const { me } = useSession();
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState('SUCCEEDED');
  const mine = !!me?.id && (me.id === r.requested_by || me.id === r.approved_by);
  const kinds = (Object.keys(EVIDENCE_KIND) as EvidenceKind[]).filter((k) => outcome === 'SUCCEEDED' || k !== 'VNPAY_PORTAL');
  if (!open) return <div className="flex flex-col gap-1">
    <button type="button" className="nx-btn-secondary h-10 self-start" onClick={() => setOpen(true)}>Đóng thủ công có bằng chứng</button>
    {mine && <small className="text-on-surface-variant font-label-sm text-label-sm" data-testid="refund-four-eyes">Bạn đã yêu cầu hoặc duyệt khoản này nên không tự đóng được; cần một quản trị viên khác.</small>}
  </div>;
  return <div className="rounded-lg border border-primary/30 bg-surface-container p-4 flex flex-col gap-3" data-testid="refund-manual-close">
    <p className="font-body-sm text-body-sm">Chỉ dùng khi đã có bằng chứng bằng văn bản từ VNPAY hoặc ngân hàng. Hệ thống không gửi lại yêu cầu hoàn và không hỏi lại VNPAY sau khi đóng.</p>
    {mine && <p className="font-body-sm text-body-sm text-error" role="alert">Bạn đã yêu cầu hoặc duyệt khoản này nên máy chủ sẽ từ chối; hãy nhờ quản trị viên khác.</p>}
    <ActionForm label="Xác nhận đóng thủ công" icon="task_alt" refresh={refresh} successText="Đã đóng khoản hoàn bằng bằng chứng; sự kiện được ghi vào nhật ký."
      onSubmit={(b) => closeRefundByHand(r.id, { outcome: b.outcome, evidenceKind: b.evidenceKind, evidenceRef: b.evidenceRef.trim(), note: b.note.trim() })}>
      <label className="flex flex-col gap-1"><span className="font-label-md text-label-md">Kết quả theo bằng chứng</span>
        <select className="nx-input min-h-11" name="outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
          <option value="SUCCEEDED">VNPAY đã hoàn tiền cho khoản này</option>
          <option value="FAILED">VNPAY không có khoản hoàn nào (cho phép hoàn lại)</option>
        </select></label>
      <label className="flex flex-col gap-1"><span className="font-label-md text-label-md">Loại bằng chứng</span>
        <select className="nx-input min-h-11" name="evidenceKind" defaultValue={kinds[0]} key={outcome}>{kinds.map((k) => <option key={k} value={k}>{EVIDENCE_KIND[k]}</option>)}</select>
        {outcome === 'FAILED' && <span className="text-body-sm text-on-surface-variant">"Không hoàn" cần văn bản của VNPAY hoặc sao kê; màn hình cổng không có dòng hoàn chưa đủ.</span>}</label>
      <label className="flex flex-col gap-1"><span className="font-label-md text-label-md">Mã tham chiếu bằng chứng</span>
        <input className="nx-input min-h-11" name="evidenceRef" minLength={6} maxLength={200} required placeholder="Mã phiếu hỗ trợ, mã giao dịch hoàn hoặc số sao kê" /></label>
      <label className="flex flex-col gap-1"><span className="font-label-md text-label-md">Ghi chú</span>
        <textarea className="nx-input" name="note" rows={3} minLength={20} maxLength={2000} required placeholder="Bạn đã xem gì, ở đâu, khi nào (ít nhất 20 ký tự)" /></label>
    </ActionForm>
    <button type="button" className="nx-btn-ghost self-start" onClick={() => setOpen(false)}>Đóng biểu mẫu</button>
  </div>;
}
