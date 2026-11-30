import type { Role_ } from './types';

export type Workspace = 'buyer' | 'seller' | 'operations' | 'admin';

export const WORKSPACE_LABEL: Record<Workspace, string> = { buyer: 'Người mua', seller: 'Người bán', operations: 'Hỗ trợ', admin: 'Quản trị' };

export const workspaceOfRole = (role: Role_): Workspace => (role === 'SELLER' ? 'seller' : role === 'SUPPORT' ? 'operations' : role === 'ADMIN' ? 'admin' : 'buyer');

export const homeFor = (role: Role_ | undefined, sellerApproved: boolean | null | undefined): string => {
  if (role === 'SELLER') return sellerApproved ? 'seller/dashboard' : 'seller-application';
  if (role === 'SUPPORT') return 'operations/dashboard';
  if (role === 'ADMIN') return 'admin/dashboard';
  return role === 'BUYER' ? 'dashboard' : 'profile';
};
