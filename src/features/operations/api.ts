import { queryOptions } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type { AuditEntry, ExceptionRow } from './types';

export const operationsKeys = { exceptions: ['exceptions'] as const, audit: ['audit'] as const };

export const exceptionsQuery = () => queryOptions({ queryKey: operationsKeys.exceptions, queryFn: () => api<ExceptionRow[]>('/operations/exceptions'), refetchInterval: 15000 });

export const auditQuery = (options: { refetchInterval?: number; enabled?: boolean } = {}) => queryOptions({
  queryKey: operationsKeys.audit, queryFn: () => api<AuditEntry[]>('/operations/audit'), refetchInterval: options.refetchInterval, enabled: options.enabled,
});
