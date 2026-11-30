import type { ExceptionRow } from './types';
import { actionLabels, AUDIT_AREAS } from '../../shared/lib/labels';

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

export interface AuditFiltersValue { q: string; actor: 'ALL' | 'USER' | 'SYSTEM'; range: 'ALL' | '1h' | '24h'; area: string }
export const defaultAuditFilters: AuditFiltersValue = { q: '', actor: 'ALL', range: 'ALL', area: '' };
export const AUDIT_PAGE_SIZE = 25;

export function auditSearchParams({ q, actor, range, area }: AuditFiltersValue, now: number, page: number): URLSearchParams {
  const params = new URLSearchParams({ page: String(page), size: String(AUDIT_PAGE_SIZE), until: new Date(now).toISOString() });
  const search = q.trim();
  if (search) {
    const labelActions = Object.entries(actionLabels).filter(([, label]) => label.toLowerCase().includes(search.toLowerCase())).map(([action]) => action);
    params.set('q', search);
    if (labelActions.length) params.set('labelActions', labelActions.join(','));
  }
  if (actor !== 'ALL') params.set('actor', actor);
  if (range !== 'ALL') params.set('since', new Date(now - (range === '1h' ? 3600_000 : 86_400_000)).toISOString());
  const scopes = area === 'other' ? AUDIT_AREAS.flatMap(([, , prefixes]) => prefixes) : AUDIT_AREAS.find(([key]) => key === area)?.[2];
  if (scopes) params.set('scopes', scopes.join(','));
  if (area === 'other') params.set('excludeScopes', 'true');
  return params;
}
