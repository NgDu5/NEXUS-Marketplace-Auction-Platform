import { api } from '../../shared/api/client';
import type {
  AccountRow, ApplicationView, LoginResult, Profile, QueueRow, RegisterRequest, RegisterResult, Role, RoleOption,
  SellerApplicationBody, UserListFilter,
} from './types';

/** Typed endpoint functions of the identity API (base path /api/v1). No React, no caching: see queries.ts and hooks/. */

export const fetchProfile = (signal?: AbortSignal) => api<Profile>('/me', { signal });

export const login = (email: string, password: string) =>
  api<LoginResult>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const logout = () => api('/auth/logout', { method: 'POST' });

export const register = (body: RegisterRequest) =>
  api<RegisterResult>('/auth/register', { method: 'POST', body: JSON.stringify(body) });

export const fetchUsers = ({ q, page, size }: UserListFilter, signal?: AbortSignal) =>
  api<AccountRow[]>(`/users?q=${encodeURIComponent(q)}&page=${page}&size=${size}`, { signal });

export const fetchAssignableRoles = (signal?: AbortSignal) => api<RoleOption[]>('/roles/assignable', { signal });

export const assignRole = (id: string, role: Role) =>
  api(`/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });

export const fetchMySellerApplications = (signal?: AbortSignal) => api<ApplicationView[]>('/me/seller-application', { signal });

export const submitSellerApplication = (body: SellerApplicationBody) =>
  api('/me/seller-application', { method: 'POST', body: JSON.stringify(body) });

export const fetchSellerReviewQueue = (signal?: AbortSignal) => api<QueueRow[]>('/operations/seller-applications', { signal });

/** Approval has no body; rejection sends the reason. */
export const approveSellerApplication = (id: string) =>
  api(`/operations/seller-applications/${id}/approve`, { method: 'POST' });

export const rejectSellerApplication = (id: string, reason: string) =>
  api(`/operations/seller-applications/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) });
