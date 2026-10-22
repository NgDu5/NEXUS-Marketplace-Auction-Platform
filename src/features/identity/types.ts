/**
 * Identity & RBAC request/response types as the API sends them (JSON keys are snake_case where the server says so)
 * Scope: single-role accounts & data-driven RBAC
 * 
 * Rules:
 * - Every account has EXACTLY ONE role (BUYER | SELLER | SUPPORT | ADMIN).
 * - Permissions are evaluated by Backend on every request.
 * - SELLER permissions with `seller_gated: true` are only active when `sellerApprovedAt` is not null.
 */

export type Role = 'BUYER' | 'SELLER' | 'SUPPORT' | 'ADMIN';

export type UserStatus = 'ACTIVE' | 'DISABLED' | 'DELETED';

export type PermissionCode =
  | 'ADDRESS.MANAGE'
  | 'AUCTION.BID'
  | 'AUCTION.CREATE'
  | 'AUCTION.LIST'
  | 'AUCTION.SUSPEND'
  | 'AUCTION.UPDATE'
  | 'AUCTION.VIEW'
  | 'AUCTION.VIEW_BID_HISTORY'
  | 'AUDIT_LOG.VIEW'
  | 'CART.MANAGE'
  | 'CASE.HANDLE'
  | 'CASE.MANAGE_ALL'
  | 'CASE.OPEN'
  | 'CASE.RESPOND'
  | 'CATEGORY.MANAGE'
  | 'CHECKOUT.START'
  | 'EVENT_LOG.VIEW'
  | 'INVENTORY.ADJUST'
  | 'INVOICE.VIEW'
  | 'MEDIA.UPLOAD'
  | 'ORDER.CANCEL'
  | 'ORDER.LIST'
  | 'ORDER.PREPARE'
  | 'ORDER.VIEW'
  | 'ORDER.VIEW_ALL'
  | 'PAYABLE.VIEW'
  | 'PAYMENT.REVIEW'
  | 'PAYMENT.START'
  | 'PAYOUT.APPROVE'
  | 'PRODUCT.CREATE'
  | 'PRODUCT.LIST'
  | 'PRODUCT.MODERATE'
  | 'PRODUCT.UPDATE'
  | 'PRODUCT.VIEW'
  | 'PROFILE.UPDATE'
  | 'PROFILE.VIEW'
  | 'WALLET.VIEW'
  | 'REFUND.APPROVE'
  | 'REFUND.REQUEST'
  | 'ROLE.CREATE'
  | 'ROLE.DELETE'
  | 'ROLE.LIST'
  | 'ROLE.UPDATE'
  | 'ROLE.VIEW'
  | 'SELLER_APPLICATION.REVIEW'
  | 'SELLER_APPLICATION.SUBMIT'
  | 'SHIPPING.CREATE_SHIPMENT'
  | 'SHIPPING.QUOTE'
  | 'SHIPPING.UPDATE_STATUS'
  | 'SHIPPING.VIEW_SHIPMENT'
  | 'USER.ASSIGN_ROLE'
  | 'USER.LIST'
  | 'USER.UPDATE'
  | 'USER.VIEW';

/** TV3 response shape from GET /api/v1/me. The server uses snake_case JSON. */
export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  delivery_address?: string | null;
  status: UserStatus;
  version: number;
  role: Role;
  seller_approved: boolean;
  permissions: string[];
}

/** Opaque bearer session response from POST /api/v1/auth/login. */
export interface LoginResult {
  token: string;
  sessionId: string;
  expiresAt: string;
  credentialMode: 'OPAQUE_BEARER_SESSION';
}

export type ApplicantType = 'INDIVIDUAL' | 'HOUSEHOLD' | 'BUSINESS';

export interface ApplicationView {
  id: string; status: 'SUBMITTED' | 'APPROVED' | 'REJECTED'; applicant_type: ApplicantType; shop_name: string;
  contact_name: string; contact_phone: string; pickup_address: string; submitted_at: string;
  decision_reason: string | null; identity_number_masked: string | null; payout_account_masked: string | null;
}

/** A row of the staff seller-application queue (GET /operations/seller-applications). */
export interface QueueRow { applicant_id: string; applicant_name: string; applicant_email: string; application: ApplicationView }

/** Body of POST /me/seller-application and of the `application` part of a seller registration. */
export interface SellerApplicationBody {
  applicantType: ApplicantType; shopName: string; legalName: string; taxCode: string; identityNumber: string;
  contactName: string; contactPhone: string; pickupAddress: string; payoutBank: string; payoutAccountName: string;
  payoutAccountNumber: string; note: string;
}

/** Body of POST /auth/register. A seller sign-up carries its application; nobody can choose a role or status. */
export interface RegisterRequest {
  email: string; password: string; fullName: string; phone: string; accountType: 'BUYER' | 'SELLER';
  application?: SellerApplicationBody;
}

export interface RegisterResult { message: string }

/** A row of GET /users. */
export interface AccountRow {
  id: string; email: string; full_name: string; status: UserStatus; role: Role; seller_approved: boolean;
}

/** An entry of GET /roles/assignable (SELLER is never assignable: it comes from the seller application). */
export interface RoleOption { code: 'BUYER' | 'SUPPORT' | 'ADMIN'; name: string }

export interface UserListFilter { q: string; page: number; size: number }
