import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { CaseCard } from './CaseCard';
import { EvidenceField } from './CaseParts';
import { useEvidencePhotos } from '../caseHelpers';
import { caseKeys, COMPLAINT_KIND, openCancelRequest, openComplaint, orderCasesQuery, uploadComplaintEvidence, type ComplaintKind } from '../api';
import { orderEffects } from '../../orders/api';
import type { OrderDetail } from '../../orders/types';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** The "Khiếu nại, hủy & hoàn tiền" block of an order: the cases it has, and the one request the buyer may make in the order's current state. */
export function OrderCasesPanel({ o, buyer, seller }: { o: OrderDetail; buyer: boolean; seller: boolean }) {
  const { can } = useSession();
  const q = useQuery(orderCasesQuery(o.id));
  const cases = q.data ?? [];
  const hasOpen = cases.some((c) => c.status !== 'RESOLVED');
  // the button at the top of the order page asks for the form to open: the form is made again, already open
  const [asked, setAsked] = useState(0);
  useEffect(() => { const ask = () => setAsked((n) => n + 1); window.addEventListener('nexus:open-case-form', ask); return () => window.removeEventListener('nexus:open-case-form', ask); }, []);
  const mayComplain = buyer && can('CASE.OPEN') && ['IN_DELIVERY', 'DELIVERED'].includes(o.status);
  const mayRequestCancel = buyer && can('CASE.OPEN') && ['PAID', 'PREPARING'].includes(o.status);
  if (seller && !buyer && !cases.length && !q.isPending && !q.error) return null;
  return <section id="cases-panel" className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="cases-h" data-testid="order-cases">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="cases-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="support_agent" className="text-primary" />Khiếu nại, hủy & hoàn tiền</h2>
      {buyer && <Link to="cases" className="nx-btn-ghost">Xem hồ sơ của tôi</Link>}
    </div>
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()}>
      {o.status === 'REFUNDED' && <p className="font-body-sm text-body-sm text-tertiary">Đơn đã được hoàn tiền.</p>}
      {cases.length > 0 && <ul className="flex flex-col gap-3">{cases.map((c) => <CaseCard key={c.id} c={c} viewer={buyer ? 'buyer' : 'seller'} can={can} />)}</ul>}
      {mayRequestCancel && !hasOpen && <CancelRequestForm key={'cancel' + asked} o={o} startOpen={asked > 0} />}
      {mayComplain && !hasOpen && <ComplaintForm key={'complaint' + asked} o={o} startOpen={asked > 0} />}
      {!cases.length && !mayRequestCancel && !mayComplain && o.status !== 'REFUNDED' && <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có hồ sơ nào cho đơn này.</p>}
    </QueryState>
  </section>;
}

/** Asking to cancel an order that is already paid but not yet handed to the carrier: the reason, and photos if there is anything to show. The seller may agree at once, otherwise the staff decide. */
function CancelRequestForm({ o, startOpen }: { o: OrderDetail; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const evidence = useEvidencePhotos((file) => uploadComplaintEvidence(o.id, file));
  const action = useAction([caseKeys.all, ...orderEffects(o.id)]);
  if (!open) return <button type="button" className="nx-btn-secondary self-start" onClick={() => setOpen(true)}><Icon name="cancel" className="text-[18px]" />Yêu cầu hủy đơn đã thanh toán</button>;
  return <form className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-surface-container p-4" data-testid="cancel-request-form" onSubmit={(e) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get('reason') ?? '').trim();
    action.mutate(async () => { await openCancelRequest(o.id, reason, evidence.photos); setOpen(false); evidence.reset(); });
  }}>
    <h3 className="font-label-lg text-label-lg">Yêu cầu hủy đơn đã thanh toán</h3>
    <label className="nx-label">Lý do bạn muốn hủy đơn (5–2000 ký tự)<textarea className="nx-input" name="reason" rows={3} required minLength={5} maxLength={2000} placeholder="Lý do bạn muốn hủy đơn đã thanh toán (tối thiểu 5 ký tự)" /></label>
    <EvidenceField evidence={evidence} label="Ảnh bằng chứng, nếu có (ảnh chụp trao đổi, ảnh sản phẩm đặt nhầm…)" testId="cancel-photos" />
    <p className="font-body-sm text-body-sm text-on-surface-variant">Nếu người bán chưa bàn giao cho vận chuyển, họ có thể đồng ý hủy ngay và tiền được hoàn về ví của bạn. Nếu không, nhân viên sẽ quyết định.</p>
    <ErrorMessage error={action.error} />
    <div className="flex gap-2 justify-end"><button type="button" className="nx-btn-ghost" onClick={() => setOpen(false)}>Hủy</button><button type="submit" className="nx-btn" disabled={action.isPending || evidence.uploading}>{action.isPending ? 'Đang gửi…' : 'Gửi yêu cầu hủy'}</button></div>
  </form>;
}

function ComplaintForm({ o, startOpen }: { o: OrderDetail; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const evidence = useEvidencePhotos((file) => uploadComplaintEvidence(o.id, file));
  const action = useAction([caseKeys.all, ...orderEffects(o.id)]);
  if (!open) return <button type="button" className="nx-btn-secondary self-start" onClick={() => setOpen(true)}><Icon name="report" className="text-[18px]" />Khiếu nại đơn hàng</button>;
  return <form className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-surface-container p-4" data-testid="complaint-form" onSubmit={(e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    action.mutate(async () => { await openComplaint(o.id, f.kind as ComplaintKind, f.description, evidence.photos); setOpen(false); evidence.reset(); });
  }}>
    <h3 className="font-label-lg text-label-lg">Khiếu nại đơn hàng</h3>
    <label className="nx-label">Loại vấn đề<select className="nx-input h-11" name="kind" required>{(Object.keys(COMPLAINT_KIND) as ComplaintKind[]).map((k) => <option key={k} value={k}>{COMPLAINT_KIND[k]}</option>)}</select></label>
    <label className="nx-label">Mô tả (5–2000 ký tự)<textarea className="nx-input" name="description" rows={4} required minLength={5} maxLength={2000} /></label>
    <EvidenceField evidence={evidence} label="Ảnh bằng chứng" testId="complaint-photos" />
    <p className="font-body-sm text-body-sm text-on-surface-variant">Chụp rõ tình trạng hàng và hộp. Khi có khiếu nại đang mở, đơn sẽ không tự động hoàn tất.</p>
    <ErrorMessage error={action.error} />
    <div className="flex gap-2 justify-end"><button type="button" className="nx-btn-ghost" onClick={() => setOpen(false)}>Hủy</button><button type="submit" className="nx-btn" disabled={action.isPending || evidence.uploading}>{action.isPending ? 'Đang gửi…' : 'Gửi khiếu nại'}</button></div>
  </form>;
}
