import { queryOptions } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type { AuditEntry, ReconciliationKind, ReconciliationPage } from './types';

export const operationsKeys = { exceptions: ['exceptions'] as const, audit: ['audit'] as const };

export const reconciliationQuery = (kind: ReconciliationKind, q: string, page: number) => queryOptions({
  queryKey: [...operationsKeys.exceptions, kind, q, page],
  queryFn: ({ signal }) => api<ReconciliationPage>('/operations/reconciliation?' + new URLSearchParams({
    kind, q, page: String(page),
  }), { signal }),
  refetchInterval: 15000,
});

export const auditQuery = (options: { enabled?: boolean; search?: string } = {}) => queryOptions({
  queryKey: [...operationsKeys.audit, options.search ?? ''],
  queryFn: ({ signal }) => api<AuditEntry[]>('/operations/audit' + (options.search ? '?' + options.search : ''), { signal }),
  enabled: options.enabled,
});
