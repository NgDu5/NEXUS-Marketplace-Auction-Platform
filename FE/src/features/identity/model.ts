import type { AuditEntry } from '../operations/types';
import type { AuthSession, SessionState, UserRow } from './types';


export type UserTab = 'all' | 'BUYER' | 'SELLER' | 'SUPPORT' | 'ADMIN' | 'DISABLED';

export const STRENGTH_LABELS = ['Yếu', 'Trung bình', 'Khá', 'Mạnh', 'Rất mạnh'] as const;

export const passwordScore = (pw: string) =>
  Math.min(4, (pw.length >= 12 ? 1 : 0) + (pw.length >= 16 ? 1 : 0) + (/[A-Z]/.test(pw) && /[a-z]/.test(pw) ? 1 : 0) + (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw) ? 1 : 0));

export function sessionState(r: AuthSession, current: string | null): SessionState {
  if (r.revoked_at) return 'REVOKED';
  if (new Date(r.expires_at).getTime() <= Date.now()) return 'EXPIRED';
  if (Date.now() - new Date(r.last_seen_at).getTime() > 30 * 60_000) return 'EXPIRED';
  return r.id === current ? 'CURRENT' : 'ACTIVE';
}

export const maskEmail = (e: string) => e.replace(/^(.{1,2})[^@]*(@.*)$/, '$1***$2');

const hasRole = (u: UserRow, role: string) => u.role === role;

export const userCounts = (users: readonly UserRow[]): Record<UserTab, number> => ({
  all: users.length, BUYER: users.filter((u) => hasRole(u, 'BUYER')).length, SELLER: users.filter((u) => hasRole(u, 'SELLER')).length, SUPPORT: users.filter((u) => hasRole(u, 'SUPPORT')).length, ADMIN: users.filter((u) => hasRole(u, 'ADMIN')).length, DISABLED: users.filter((u) => u.status === 'DISABLED').length,
});

export const filterUsers = (users: readonly UserRow[], q: string, tab: UserTab) =>
  users.filter((u) => (!q || (u.full_name + u.email).toLowerCase().includes(q.toLowerCase())) && (tab === 'all' || (tab === 'DISABLED' ? u.status === 'DISABLED' : hasRole(u, tab))));

export const recentAccountAudit = (audit: readonly AuditEntry[]) => audit.filter((a) => /^(USER|ROLE|AUTH)\./.test(a.action)).slice(0, 3);

export const recentAuditActivity = (audit: readonly AuditEntry[], limit = 3) => audit.slice(0, limit);

/** The label the server gives an address saved without one; it is not worth showing. */
export const DEFAULT_LABEL = 'Địa chỉ giao hàng';
