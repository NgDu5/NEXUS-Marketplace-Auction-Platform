import { useQuery } from '@tanstack/react-query';
import { orderEffects } from '../../orders/api';
import { REVIEW_DECISION, resolveReview, reviewKeys, reviewQuery } from '../api';
import { time, vnd } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function PaymentReviewPanel({ orderId }: { orderId: string }) {
  const q = useQuery(reviewQuery(orderId));
  const action = useAction([reviewKeys.detail(orderId), reviewKeys.refunds, ...orderEffects(orderId)]);
  const d = q.data;
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-3" aria-labelledby="review-h" data-testid="payment-review">
    <h2 id="review-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="fact_check" className="text-primary" />Đối soát tài chính</h2>
    <QueryState pending={q.isPending} error={q.error}>{d && <>
      <p className="font-body-sm text-body-sm">{d.reason ?? 'Không có lý do ghi nhận.'}{d.opened_at ? ' • mở ' + time(d.opened_at) : ''}</p>
      <ul className="flex flex-col gap-1.5">{d.attempts.map((a) => <li key={a.id} className="rounded-lg bg-surface-container p-2 font-body-sm text-body-sm flex flex-wrap gap-2 items-center">Lần #{a.attempt_number} <Badge value={a.status} /> {vnd(a.requested_amount)}{a.confirmed_amount ? ' • thu ' + vnd(a.confirmed_amount) : ''}{a.provider_transaction_id ? ' • GD ' + a.provider_transaction_id : ''}</li>)}</ul>
      {d.extra_captures.length > 0 && <p className="font-body-sm text-body-sm text-error">Thu thừa: {d.extra_captures.map((e) => vnd(e.amount)).join(', ')}</p>}
      {d.refunds.length > 0 && <p className="font-body-sm text-body-sm">Hoàn tiền phát sinh: {d.refunds.map((r) => vnd(r.amount) + ' (' + r.status + ')').join(', ')}</p>}
      {d.review_status === 'RESOLVED' ? <p className="font-body-sm text-body-sm text-tertiary">Đã xử lý: {d.resolution}{d.note ? ' — ' + d.note : ''}</p>
        : d.allowed_decisions.length === 0 ? <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa thể quyết định: còn lần thanh toán chưa rõ kết quả. Hãy đối soát các lần đó trước.</p>
        : <form className="flex flex-col gap-2 rounded-lg border border-primary/30 bg-surface-container p-3" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; action.mutate(() => resolveReview(orderId, f.decision, f.note)); }}>
          <label className="nx-label">Quyết định<select className="nx-input h-10" name="decision" required>{d.allowed_decisions.map((a) => <option key={a} value={a}>{REVIEW_DECISION[a] ?? a}</option>)}</select></label>
          <label className="nx-label">Ghi chú xử lý (5–1000 ký tự)<textarea className="nx-input" name="note" rows={2} required minLength={5} maxLength={1000} /></label>
          <ErrorMessage error={action.error} />
          <button className="nx-btn self-end" type="submit" disabled={action.isPending}>{action.isPending ? 'Đang xử lý…' : 'Chốt đối soát'}</button>
        </form>}
    </>}</QueryState>
  </section>;
}
