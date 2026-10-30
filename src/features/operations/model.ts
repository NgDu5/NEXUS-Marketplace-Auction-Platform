import type { AuditEntry, ExceptionRow } from './types';

export type ExceptionKind = 'all' | 'payment' | 'review' | 'label' | 'delivery';

export const kindOf = (e: ExceptionRow): ExceptionKind[] => {
  const k: ExceptionKind[] = [];
  if (e.payment_status === 'UNKNOWN') k.push('payment');
  if (e.payment_review_status === 'REQUIRED') k.push('review');
  if (e.request_status && ['INITIATED', 'UNKNOWN', 'FAILED'].includes(e.request_status)) k.push('label');
  if (e.delivery_status === 'DELIVERY_FAILED') k.push('delivery');
  return k;
};

export function groupExceptions(rows: readonly ExceptionRow[]): ExceptionRow[] {
  const m = new Map<string, ExceptionRow>();
  for (const e of rows) { const prev = m.get(e.id); m.set(e.id, prev && prev.payment_status === 'UNKNOWN' ? prev : e); }
  return [...m.values()];
}

export const countKind = (grouped: readonly ExceptionRow[], k: ExceptionKind) => grouped.filter((e) => kindOf(e).includes(k)).length;

export interface AuditQuery { q: string; actor: 'ALL' | 'USER' | 'SYSTEM'; range: 'ALL' | '1h' | '24h'; now: number }

export function filterAudit(all: readonly AuditEntry[], { q, actor, range, now }: AuditQuery): AuditEntry[] {
  const since = range === 'ALL' ? 0 : now - (range === '1h' ? 3600_000 : 86_400_000);
  return all.filter((a) => (!q || (a.action + a.details).toLowerCase().includes(q.toLowerCase())) && (actor === 'ALL' || a.actor_kind === actor) && (!since || new Date(a.occurred_at).getTime() >= since));
}
