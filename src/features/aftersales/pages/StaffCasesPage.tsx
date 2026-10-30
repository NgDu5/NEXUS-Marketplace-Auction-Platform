import { useState } from 'react';
import { useQuery, type QueryKey } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { addCaseNote, CASE_STATUS, CASE_TYPE, caseDetailQuery, caseKeys, caseQueueQuery, claimCase, COMPLAINT_KIND, decideCase, DECISION, RETURN_STATUS, type CaseDetail, type CaseSummary, type CaseType } from '../api';
import { orderEffects } from '../../orders/api';
import { vnd, time } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const effects = (orderId: string) => [caseKeys.all, ...orderEffects(orderId)];

export function StaffCasesPage() {
  const { can } = useSession();
  const [state, setState] = useState('active');
  const [type, setType] = useState('');
  const [owner, setOwner] = useState('any');
  const [open, setOpen] = useState<string | null>(null);
  const q = useQuery(caseQueueQuery(state, type, owner));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Hồ sơ khiếu nại, hủy đơn & hoàn tiền" lead="Nhận hồ sơ, ghi chú, rồi quyết định. Mỗi hồ sơ chỉ một nhân viên xử lý; quyết định hoàn tiền chờ quản trị viên duyệt." />
    <div className="flex flex-wrap gap-3 mb-4" aria-label="Bộ lọc hồ sơ">
      <label className="nx-label">Trạng thái<select className="nx-input h-10" value={state} onChange={(e) => setState(e.target.value)}><option value="active">Đang mở</option><option value="RESOLVED">Đã đóng</option><option value="all">Tất cả</option></select></label>
      <label className="nx-label">Loại<select className="nx-input h-10" value={type} onChange={(e) => setType(e.target.value)}><option value="">Tất cả</option>{(Object.keys(CASE_TYPE) as CaseType[]).map((t) => <option key={t} value={t}>{CASE_TYPE[t]}</option>)}</select></label>
      <label className="nx-label">Người xử lý<select className="nx-input h-10" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="any">Tất cả</option><option value="mine">Của tôi</option><option value="unassigned">Chưa có người nhận</option></select></label>
    </div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có hồ sơ trong bộ lọc này.">
      <ul className="flex flex-col gap-3" data-testid="case-queue">{rows.map((c) => <li key={c.id} className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-3" data-case-order={c.order_number}>
        <CaseRow c={c} open={open === c.id} toggle={() => setOpen(open === c.id ? null : c.id)} readable={c.mine || can('CASE.MANAGE_ALL')} />
        {!c.mine && !can('CASE.MANAGE_ALL') && <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">{c.summary}</p>}
        {!c.assigned && c.status !== 'RESOLVED' && <ActionButton icon="person_add" refresh={[caseKeys.all, caseKeys.detail(c.id)]} work={() => claimCase(c.id)} successText={null}>Nhận hồ sơ</ActionButton>}
        {open === c.id && (c.mine || can('CASE.MANAGE_ALL')) && <CasePanel id={c.id} />}
      </li>)}</ul>
    </QueryState>
  </>;
}

function CaseRow({ c, open, toggle, readable }: { c: CaseSummary; open: boolean; toggle: () => void; readable: boolean }) {
  return <div className="flex flex-wrap items-center gap-2">
    {readable ? <button type="button" className="font-headline-sm text-headline-sm text-primary hover:underline" aria-expanded={open} onClick={toggle}>Đơn #{c.order_number}</button> : <span className="font-headline-sm text-headline-sm">Đơn #{c.order_number}</span>}
    <span className="font-label-lg text-label-lg">{CASE_TYPE[c.case_type]}</span><Badge value={c.status} label={CASE_STATUS[c.status]} />
    {c.return_status && <span className="nx-chip">{RETURN_STATUS[c.return_status]}</span>}
    {c.overdue && <span className="nx-chip bg-error-container/30 text-error">Quá hạn</span>}
    {c.mine ? <span className="nx-chip bg-tertiary/10 text-tertiary">Của tôi</span> : c.assigned ? <span className="nx-chip">Đã có người nhận</span> : <span className="nx-chip bg-primary/15 text-primary">Chưa nhận</span>}
    <span className="font-label-sm text-label-sm text-outline ml-auto">Mở {time(c.opened_at)}{c.due_at ? ' • Hạn ' + time(c.due_at) : ''}</span>
  </div>;
}

function CasePanel({ id }: { id: string }) {
  const q = useQuery(caseDetailQuery(id));
  return <QueryState pending={q.isPending} error={q.error}>{q.data && <CaseDetailView d={q.data} />}</QueryState>;
}

function CaseDetailView({ d }: { d: CaseDetail }) {
  const h = d.header;
  const refresh = [...effects(h.order_id), caseKeys.detail(h.id)];
  const resolved = h.status === 'RESOLVED';
  return <div className="flex flex-col gap-3 border-t border-outline-variant/30 pt-3">
    <p className="font-body-sm text-body-sm whitespace-pre-line">{h.summary}</p>
    {d.complaint_kind && <p className="font-body-sm text-body-sm">Loại: {COMPLAINT_KIND[d.complaint_kind]}{d.detail ? ' — ' + d.detail : ''}</p>}
    <p className="font-body-sm text-body-sm text-on-surface-variant">Đơn: {d.order.first_title ?? '—'} • {vnd(d.order.total_amount)} • Người mua {d.order.buyer_name} • Người bán {d.order.seller_name} • Trạng thái đơn {d.order.status}{d.order.delivered_at ? ' • Giao ' + time(d.order.delivered_at) : ''}. <Link to={'operations/orders/' + d.order.id} className="text-primary hover:underline">Mở hồ sơ đơn</Link></p>
    {d.evidence.length > 0 && <p className="font-body-sm text-body-sm">Bằng chứng: {d.evidence.map((e) => <a key={e.id} href={e.ref} target="_blank" rel="noreferrer" className="text-primary hover:underline mr-2">{e.ref}</a>)}</p>}
    {d.seller_response && <p className="font-body-sm text-body-sm"><b>Người bán phản hồi:</b> {d.seller_response}</p>}
    {h.return_status && <p className="font-body-sm text-body-sm"><b>Trả hàng:</b> {RETURN_STATUS[h.return_status]}{d.return_note ? ' — ' + d.return_note : ''}{d.order.return_address ? ' • Địa chỉ trả: ' + d.order.return_address : ''}</p>}
    {d.notes.length > 0 && <ul className="flex flex-col gap-1.5">{d.notes.map((n) => <li key={n.id} className="rounded-lg bg-surface-container p-2 font-body-sm text-body-sm"><span className="font-label-sm text-label-sm text-outline">{n.kind} • {n.author_name} • {time(n.created_at)}</span><br />{n.body}</li>)}</ul>}
    {resolved && <p className="font-body-sm text-body-sm text-tertiary">Đã đóng: {h.decision}{d.decision_note ? ' — ' + d.decision_note : ''}</p>}
    {!resolved && h.assigned && !h.mine && d.allowed_decisions.length === 0 && <p className="font-body-sm text-body-sm text-on-surface-variant">Hồ sơ đang do {d.assignee_name ?? 'nhân viên khác'} xử lý.</p>}
    {!resolved && (h.mine || d.allowed_decisions.length > 0) && <div className="flex flex-col gap-3">
      <ReasonAction icon="edit_note" refresh={refresh} work={(t) => addCaseNote(h.id, t)} placeholder="Ghi chú nội bộ (tối thiểu 5 ký tự)" submitLabel="Lưu ghi chú" minLength={5}>Thêm ghi chú</ReasonAction>
      {d.allowed_decisions.length > 0 && <DecisionForm id={h.id} allowed={d.allowed_decisions} refresh={refresh} />}
    </div>}
  </div>;
}

function DecisionForm({ id, allowed, refresh }: { id: string; allowed: string[]; refresh: readonly QueryKey[] }) {
  const action = useAction(refresh);
  return <form className="flex flex-col gap-2 rounded-lg border border-primary/30 bg-surface-container p-3" data-testid="decision-form" onSubmit={(e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    action.mutate(() => decideCase(id, f.decision, f.note));
  }}>
    <label className="nx-label">Quyết định<select className="nx-input h-10" name="decision" required>{allowed.map((a) => <option key={a} value={a}>{DECISION[a] ?? a}</option>)}</select></label>
    <label className="nx-label">Lý do / ghi chú quyết định (hiển thị cho các bên)<textarea className="nx-input" name="note" rows={2} required minLength={5} maxLength={2000} /></label>
    <ErrorMessage error={action.error} />
    <button className="nx-btn self-end" type="submit" disabled={action.isPending}>{action.isPending ? 'Đang xử lý…' : 'Quyết định'}</button>
  </form>;
}
