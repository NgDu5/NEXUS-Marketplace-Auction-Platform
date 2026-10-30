import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { CaseCard } from './CaseCard';
import { caseKeys, COMPLAINT_KIND, openCancelRequest, openComplaint, orderCasesQuery, type ComplaintKind } from '../api';
import { orderEffects } from '../../orders/api';
import type { OrderDetail } from '../../orders/types';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

export function OrderCasesPanel({ o, buyer, seller }: { o: OrderDetail; buyer: boolean; seller: boolean }) {
  const { can } = useSession();
  const q = useQuery(orderCasesQuery(o.id));
  const cases = q.data ?? [];
  const hasOpen = cases.some((c) => c.status !== 'RESOLVED');
  const mayComplain = buyer && can('CASE.OPEN') && ['IN_DELIVERY', 'DELIVERED'].includes(o.status);
  const mayRequestCancel = buyer && can('CASE.OPEN') && ['PAID', 'PREPARING'].includes(o.status);
  if (!cases.length && !mayComplain && !mayRequestCancel) return null;
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="cases-h" data-testid="order-cases">
    <h2 id="cases-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="support_agent" className="text-primary" />Khiếu nại, hủy & hoàn tiền</h2>
    {o.status === 'REFUNDED' && <p className="font-body-sm text-body-sm text-tertiary">Đơn đã được hoàn tiền{o.refunded_at ? '.' : ''}</p>}
    {cases.length > 0 && <ul className="flex flex-col gap-3">{cases.map((c) => <CaseCard key={c.id} c={c} viewer={buyer ? 'buyer' : 'seller'} can={can} />)}</ul>}
    {mayRequestCancel && !hasOpen && <ReasonAction icon="cancel" refresh={[caseKeys.all, ...orderEffects(o.id)]} work={(reason) => openCancelRequest(o.id, reason)} placeholder="Lý do bạn muốn hủy đơn đã thanh toán (tối thiểu 5 ký tự)" submitLabel="Gửi yêu cầu hủy" minLength={5}>Yêu cầu hủy đơn đã thanh toán</ReasonAction>}
    {mayComplain && !hasOpen && <ComplaintForm o={o} />}
    {seller && !cases.length && <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có hồ sơ nào cho đơn này.</p>}
  </section>;
}

function ComplaintForm({ o }: { o: OrderDetail }) {
  const [open, setOpen] = useState(false);
  const action = useAction([caseKeys.all, ...orderEffects(o.id)]);
  if (!open) return <button type="button" className="nx-btn-secondary self-start" onClick={() => setOpen(true)}><Icon name="report" className="text-[18px]" />Khiếu nại đơn hàng</button>;
  return <form className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-surface-container p-4" data-testid="complaint-form" onSubmit={(e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const evidence = (f.evidence ?? '').split(/\s+/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
    action.mutate(async () => { await openComplaint(o.id, f.kind as ComplaintKind, f.description, evidence); setOpen(false); });
  }}>
    <label className="nx-label">Loại vấn đề<select className="nx-input h-11" name="kind" required>{(Object.keys(COMPLAINT_KIND) as ComplaintKind[]).map((k) => <option key={k} value={k}>{COMPLAINT_KIND[k]}</option>)}</select></label>
    <label className="nx-label">Mô tả (5–2000 ký tự)<textarea className="nx-input" name="description" rows={4} required minLength={5} maxLength={2000} /></label>
    <label className="nx-label">Liên kết ảnh bằng chứng (tối đa 5, mỗi dòng một đường dẫn /assets/… hoặc https://…)<textarea className="nx-input font-mono text-[12px]" name="evidence" rows={2} /></label>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Khi có khiếu nại đang mở, đơn sẽ không tự động hoàn tất.</p>
    <ErrorMessage error={action.error} />
    <div className="flex gap-2 justify-end"><button type="button" className="nx-btn-ghost" onClick={() => setOpen(false)}>Hủy</button><button type="submit" className="nx-btn" disabled={action.isPending}>{action.isPending ? 'Đang gửi…' : 'Gửi khiếu nại'}</button></div>
  </form>;
}
