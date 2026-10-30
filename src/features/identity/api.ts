import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { expectShape, isRecord, isStringArray } from '../../shared/api/guards';
import { ROLE_CODES, type AccountStatus, type Address, type AddressBody, type AuthSession, type Province, type Ward, type LoginResult, type Permission, type Profile, type ProfileBody, type RegisterBody, type Role, type Role_, type SellerRegisterBody, type UserRow } from './types';

export const identityKeys = {
  me: ['me'] as const,
  sessions: ['sessions'] as const,
  users: ['users'] as const,
  roles: ['roles'] as const,
  permissions: ['permissions'] as const,
};

const isProfile = (v: unknown): v is Profile => isRecord(v) && typeof v.id === 'string' && ROLE_CODES.includes(v.role as Role_) && isStringArray(v.permissions);

export const meQuery = (enabled: boolean) => queryOptions({
  queryKey: identityKeys.me, queryFn: async () => expectShape(await api<unknown>('/me'), isProfile, 'hồ sơ tài khoản'), enabled, refetchInterval: 15000, retry: false,
});

export const sessionsQuery = () => queryOptions({ queryKey: identityKeys.sessions, queryFn: () => api<AuthSession[]>('/auth/sessions'), refetchInterval: 15000 });

export const login = (email: string, password: string) => command<LoginResult>('/auth/login', { email, password });

export const register = (body: RegisterBody) => command('/auth/register', { ...body, accountType: 'BUYER' });
export const registerSeller = (body: SellerRegisterBody) => command('/auth/register', body);

export const updateProfile = (body: ProfileBody) => command('/me', body, 'PATCH');

export const changePassword = (currentPassword: string, newPassword: string) => command('/auth/change-password', { currentPassword, newPassword });
export const forgotPassword = (email: string) => command('/auth/forgot-password', { email });
export const resetPassword = (token: string, newPassword: string) => command('/auth/reset-password', { token, newPassword });

export const addressKeys = { all: ['addresses'] as const, provinces: ['geo', 'provinces'] as const };
export const addressesQuery = () => queryOptions({ queryKey: addressKeys.all, queryFn: () => api<Address[]>('/me/addresses') });
export const provincesQuery = () => queryOptions({ queryKey: addressKeys.provinces, queryFn: () => api<Province[]>('/geo/provinces'), staleTime: Infinity });
export const wardsQuery = (code: string) => queryOptions({ queryKey: ['geo', 'wards', code], queryFn: () => api<Ward[]>('/geo/provinces/' + encodeURIComponent(code) + '/wards'), enabled: !!code, staleTime: Infinity });
export const saveAddress = (id: string | null, body: AddressBody) => command<Address>(id ? '/me/addresses/' + id : '/me/addresses', body, id ? 'PATCH' : 'POST');
export const makeDefaultAddress = (id: string) => command<Address>('/me/addresses/' + id + '/default', undefined, 'PUT');
export const deactivateAddress = (id: string) => command<Address>('/me/addresses/' + id + '/deactivate');

export const logout = () => command('/auth/logout');

export const revokeSession = (sessionId: string) => command('/auth/sessions/' + sessionId + '/revoke');

export const USERS_PAGE = 50;
export const usersQuery = (q = '', status = '', role = '', page = 0) => queryOptions({
  queryKey: [...identityKeys.users, q, status, role, page],
  queryFn: () => api<UserRow[]>(`/operations/users?page=${page}&size=${USERS_PAGE}${q ? '&q=' + encodeURIComponent(q) : ''}${status ? '&status=' + status : ''}${role ? '&role=' + role : ''}`),
  placeholderData: (previous) => previous,
});

export const rolesQuery = (enabled = true) => queryOptions({ queryKey: identityKeys.roles, queryFn: () => api<Role[]>('/roles'), enabled });

export const permissionsQuery = () => queryOptions({ queryKey: identityKeys.permissions, queryFn: () => api<Permission[]>('/permissions') });

export const assignRole = (userId: string, role: Role_) => command('/users/' + userId + '/role', { role }, 'PUT');

export const setUserStatus = (userId: string, status: AccountStatus) => command('/users/' + userId + '/status', { status }, 'PATCH');

export const createRole = (body: { code: string; name: string; description: string | null }) => command('/roles', body);

export const saveRolePermissions = (roleId: string, permissions: string[]) => command('/roles/' + roleId + '/permissions', { permissions }, 'PUT');
