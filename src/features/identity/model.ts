import type { ApplicantType, Profile, RegisterRequest, Role, SellerApplicationBody, UserStatus } from './types';

/** Where each role lands after signing in. */
export function landing(profile: Profile) {
  if (profile.role === 'ADMIN') return 'admin/users';
  if (profile.role === 'SUPPORT') return 'operations/seller-applications';
  if (profile.role === 'SELLER') return profile.seller_approved ? 'seller/products' : 'seller-application';
  return 'profile';
}
export const can = (profile: Profile, permission: string) => profile.permissions.includes(permission);
/** The permission a hash route needs, or null when any signed-in account may open it. */
export function routeCapability(path: string) {
  if (path.startsWith('seller/products')) return 'PRODUCT.CREATE';
  if (path.startsWith('seller/inventory')) return 'INVENTORY.ADJUST';
  if (path === 'cart') return 'CART.MANAGE';
  if (path === 'wallet') return 'WALLET.VIEW';
  if (path.startsWith('operations/seller-applications')) return 'SELLER_APPLICATION.REVIEW';
  if (path === 'admin/users') return 'USER.LIST';
  return null;
}

export function applicationBody(form: FormData, applicantType: ApplicantType): SellerApplicationBody {
  const text = (key: string) => String(form.get(key) ?? '');
  return { applicantType, shopName: text('shopName'), legalName: text('legalName'), taxCode: text('taxCode'),
    identityNumber: text('identityNumber'), contactName: text('contactName'), contactPhone: text('contactPhone'),
    pickupAddress: text('pickupAddress'), payoutBank: text('payoutBank'), payoutAccountName: text('payoutAccountName'),
    payoutAccountNumber: text('payoutAccountNumber'), note: text('note') };
}
export function registrationBody(form: FormData, seller: boolean, applicantType: ApplicantType): RegisterRequest {
  const body = { email: String(form.get('email') ?? ''), password: String(form.get('password') ?? ''),
    fullName: String(form.get('fullName') ?? ''), phone: String(form.get('phone') ?? ''), accountType: seller ? 'SELLER' as const : 'BUYER' as const };
  return seller ? { ...body, application: applicationBody(form, applicantType) } : body;
}

export const USERS_PAGE_SIZE = 25;
export const roleLabels: Record<Role, string> = { BUYER: 'Người mua', SELLER: 'Người bán', SUPPORT: 'Hỗ trợ', ADMIN: 'Quản trị' };
export const statusLabels: Record<UserStatus, string> = { ACTIVE: 'Hoạt động', DISABLED: 'Đã khóa', DELETED: 'Đã xóa' };
/** The roles an administrator may hand out; SELLER only comes from an approved seller application. */
export const ASSIGNABLE_ROLES: readonly string[] = ['BUYER', 'SUPPORT', 'ADMIN'];
/** Text shown for a failed request: the message of an Error, otherwise the value as text. */
export const errorMessage = (e: unknown) => e instanceof Error ? e.message : String(e);
