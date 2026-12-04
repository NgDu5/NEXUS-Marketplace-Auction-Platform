import { useState } from 'react';
import { useQuery, type QueryKey } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { addCaseNote, CASE_STATUS, CASE_TYPE, caseDetailQuery, caseKeys, caseQueueQuery, claimCase, COMPLAINT_KIND, decideCase, DECISION, RETURN_STATUS, type CaseDetail, type CaseSummary, type CaseType } from '../api';
import { CaseSection, Facts, NextStep } from '../components/CaseParts';
import { DocumentPhotos } from '../../catalog/components/DocumentPhotos';
import { orderEffects } from '../../orders/api';
import { vnd, time } from '../../../shared/lib/format';
import { labels } from '../../../shared/lib/labels';
import { useAction } from '../../../shared/hooks/useAction';
import { useRoute } from '../../../shared/lib/router';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const effects = (orderId: string) => [caseKeys.all, ...orderEffects(orderId)];
const evidenceGroups = [
  ['BUYER', 'Ảnh của người mua'],
  ['SELLER', 'Ảnh của người bán'],
  ['STAFF', 'Ảnh do nhân viên bổ sung'],
] as const;
const STATES = [['active', 'Đang mở'], ['RESOLVED', 'Đã đóng'], ['all', 'Tất cả']] as const;

export function StaffCasesPage() {
  const { query } = useRoute();
  const caseId = query.get('case') ?? '';
  return <StaffCasesList key={caseId} caseId={caseId} />;
}

function StaffCasesList({ caseId }: { caseId: string }) {
  const { can } = useSession();
  const [state, setState] = useState('active');
  const [type, setType] = useState('');
  const [owner, setOwner] = useState('any');
  const [open, setOpen] = useState(caseId);
  const q = useQuery(caseQueueQuery(caseId ? 'all' : state, type, owner, caseId || undefined));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Hồ sơ khiếu nại, hủy đơn & hoàn tiền" lead="Nhận hồ sơ, ghi chú, rồi quyết định. Mỗi hồ sơ chỉ một nhân viên xử lý. Đơn hủy khi hàng chưa giao được hoàn tiền tự động ngay sau quyết định; hoàn tiền sau khi đã giao (khiếu nại, giao hàng thất bại) chờ quản trị viên duyệt." />
    {caseId ? <div className="flex flex-wrap gap-2 mb-4">
      <Link className="nx-btn-ghost" to="operations">Về hàng đợi đối soát</Link>
      <Link className="nx-btn-secondary" to="operations/cases">Tất cả hồ sơ</Link>
    </div> : <div className="flex flex-wrap items-end gap-x-6 gap-y-3 mb-4 rounded-xl bg-surface-container-low p-4" aria-label="Bộ lọc hồ sơ">
      <div role="group" aria-label="Trạng thái" className="flex flex-col gap-1">
        <span className="nx-label">Trạng thái</span>
        <div className="flex gap-2">{STATES.map(([key, label]) => <button key={key} type="button" aria-pressed={state === key} className={state === key ? 'nx-btn h-10' : 'nx-btn-secondary h-10'} onClick={() => setState(key)}>{label}</button>)}</div>
      </div>
      <label className="nx-label">Loại<select className="nx-input h-10" value={type} onChange={(e) => setType(e.target.value)}><option value="">Tất cả</option>{(Object.keys(CASE_TYPE) as CaseType[]).map((t) => <option key={t} value={t}>{CASE_TYPE[t]}</option>)}</select></label>
      <label className="nx-label">Người xử lý<select className="nx-input h-10" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="any">Tất cả</option><option value="mine">Của tôi</option><option value="unassigned">Chưa có người nhận</option></select></label>
      {!q.isPending && <p className="ml-auto font-label-md text-label-md text-on-surface-variant" role="status">{rows.length} hồ sơ</p>}
    </div>}
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có hồ sơ trong bộ lọc này.">
      <ul className="flex flex-col gap-3" data-testid="case-queue">{rows.map((c) => <li key={c.id} className="rounded-xl bg-surface-container-low p-4 sm:p-5 flex flex-col gap-3" data-case-order={c.order_number}>
        <CaseRow c={c} open={open === c.id} toggle={() => setOpen(open === c.id ? '' : c.id)} readable={c.mine || can('CASE.MANAGE_ALL')} />
        {!c.mine && !can('CASE.MANAGE_ALL') && <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">{c.summary}</p>}
        {!c.assigned && c.status !== 'RESOLVED' && <ActionButton icon="person_add" refresh={[caseKeys.all, caseKeys.detail(c.id)]} work={() => claimCase(c.id)} successText={null}>Nhận hồ sơ</ActionButton>}
        {open === c.id && (c.mine || can('CASE.MANAGE_ALL')) && <CasePanel id={c.id} />}
      </li>)}</ul>
    </QueryState>
  </>;
}

/** The header of a case in the queue: the order and what kind of case, who has it, and the dates. Pressing the order number opens the case. */
function CaseRow({ c, open, toggle, readable }: { c: CaseSummary; open: boolean; toggle: () => void; readable: boolean }) {
  return <div className="flex flex-col gap-2">
    <div className="flex flex-wrap items-center gap-2">
      {readable ? <button type="button" className="font-headline-sm text-headline-sm text-primary hover:underline" aria-expanded={open} onClick={toggle}>Đơn #{c.order_number}</button> : <span className="font-headline-sm text-headline-sm">Đơn #{c.order_number}</span>}
      <span className="font-label-lg text-label-lg">{CASE_TYPE[c.case_type]}</span><Badge value={c.status} label={CASE_STATUS[c.status]} />
      {c.return_status && <span className="nx-chip">{RETURN_STATUS[c.return_status]}</span>}
      {c.overdue && <span className="nx-chip bg-error-container/30 text-error">Quá hạn</span>}
      {c.mine ? <span className="nx-chip bg-tertiary/10 text-tertiary">Của tôi</span> : c.assigned ? <span className="nx-chip">Đã có người nhận</span> : <span className="nx-chip bg-primary/15 text-primary">Chưa nhận</span>}
      {readable && <button type="button" className="nx-btn-ghost h-9 px-3 ml-auto" aria-expanded={open} onClick={toggle}>{open ? 'Thu gọn' : 'Xử lý hồ sơ'}</button>}
    </div>
    <Facts items={[['Mở lúc', time(c.opened_at)], ['Hạn xử lý', c.due_at && c.status !== 'RESOLVED' ? time(c.due_at) : null], ['Quyết định', c.decision && DECISION[c.decision] ? DECISION[c.decision] : null]]} />
  </div>;
}

function CasePanel({ id }: { id: string }) {
  const q = useQuery(caseDetailQuery(id));
  return <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()}>{q.data && <CaseDetailView d={q.data} />}</QueryState>;
}

/**
 * An open case in two columns on a wide screen: what happened on the left (the order, what each side said, the photos, the notes) and what to do on the right (the next step, a note, the decision).
 * On a narrow screen the same parts stack, the part to act on first.
 */
function CaseDetailView({ d }: { d: CaseDetail }) {
  const h = d.header;
  const refresh = [...effects(h.order_id), caseKeys.detail(h.id)];
  const resolved = h.status === 'RESOLVED';
  const canAct = !resolved && (h.mine || d.allowed_decisions.length > 0);
  return <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4 border-t border-outline-variant/30 pt-4">
    <div className="flex flex-col gap-3 xl:order-1 order-2">
      <CaseSection title="Đơn hàng" icon="receipt_long">
        <Facts items={[['Sản phẩm', d.order.first_title ?? '—'], ['Tổng tiền', vnd(d.order.total_amount)], ['Người mua', d.order.buyer_name], ['Người bán', d.order.seller_name], ['Trạng thái đơn', labels[d.order.status] ?? 'Chưa rõ'],
          ['Thanh toán lúc', d.order.paid_at ? time(d.order.paid_at) : null], ['Giao lúc', d.order.delivered_at ? time(d.order.delivered_at) : null]]} />
      </CaseSection>
      <CaseSection title="Nội dung hồ sơ" icon="description">
        <p className="font-body-sm text-body-sm whitespace-pre-line">{h.summary}</p>
        {d.complaint_kind && <p className="font-body-sm text-body-sm"><span className="nx-chip mr-2">{COMPLAINT_KIND[d.complaint_kind]}</span>Loại: {COMPLAINT_KIND[d.complaint_kind]}{d.detail ? ' — ' + d.detail : ''}</p>}
        {d.seller_response ? <p className="font-body-sm text-body-sm"><b>Người bán phản hồi:</b> {d.seller_response}</p> : !resolved && <p className="font-body-sm text-body-sm text-outline">Người bán chưa phản hồi.</p>}
        {h.return_status && <p className="font-body-sm text-body-sm"><b>Trả hàng:</b> {RETURN_STATUS[h.return_status]}{d.return_note ? ' — ' + d.return_note : ''}{d.order.return_address ? ' • Địa chỉ trả: ' + d.order.return_address : ''}</p>}
      </CaseSection>
      {d.evidence.length > 0 && <CaseSection title="Ảnh bằng chứng" icon="photo_library">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{evidenceGroups.map(([side, title]) => {
          const photos = d.evidence.filter((item) => item.side === side).map((item) => item.ref);
          return photos.length > 0 && <div className="flex flex-col gap-1" key={side}>
            <p className="text-sm font-medium">{title} ({photos.length})</p>
            <DocumentPhotos photos={photos} size="size-24" />
          </div>;
        })}</div>
      </CaseSection>}
      {d.notes.length > 0 && <CaseSection title="Ghi chú và diễn biến" icon="history">
        <ul className="flex flex-col gap-1.5">{d.notes.map((n) => <li key={n.id} className="rounded-lg bg-surface-container p-2 font-body-sm text-body-sm"><span className="font-label-sm text-label-sm text-outline">{n.kind} • {n.author_name} • {time(n.created_at)}</span><br />{n.body}</li>)}</ul>
      </CaseSection>}
    </div>
    <div className="flex flex-col gap-3 xl:order-2 order-1 xl:sticky xl:top-20 self-start">
      <CaseSection title="Xử lý hồ sơ" icon="gavel" tone="action">
        <NextStep c={h} viewer="staff" />
        {resolved && <p className="font-body-sm text-body-sm text-tertiary">Đã đóng{h.decision ? ' · ' + (DECISION[h.decision] ?? 'Đã có quyết định') : ''}{d.decision_note ? ' · ' + d.decision_note : ''}</p>}
        {!resolved && h.assigned && !h.mine && d.allowed_decisions.length === 0 && <p className="font-body-sm text-body-sm text-on-surface-variant">Hồ sơ đang do {d.assignee_name ?? 'nhân viên khác'} xử lý.</p>}
        {canAct && <div className="flex flex-col gap-3">
          <ReasonAction icon="edit_note" refresh={refresh} work={(t) => addCaseNote(h.id, t)} placeholder="Ghi chú nội bộ (tối thiểu 5 ký tự)" submitLabel="Lưu ghi chú" minLength={5}>Thêm ghi chú</ReasonAction>
          {d.allowed_decisions.length > 0 && <DecisionForm id={h.id} allowed={d.allowed_decisions} refresh={refresh} />}
        </div>}
      </CaseSection>
    </div>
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
