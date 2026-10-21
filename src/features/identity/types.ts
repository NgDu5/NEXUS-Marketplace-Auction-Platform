/**
 * Shared Identity & RBAC Request/Response Types
 * Scope: TV2 - Single-role accounts & Data-driven RBAC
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

export interface UserProfile {
  id: string; // UUID
  email: string;
  fullName: string;
  phone: string;
  deliveryAddress?: string | null;
  role: Role;
  status: UserStatus;
  sellerApprovedAt?: string | null; // ISO-8601 string or null
  permissions: PermissionCode[];
  createdAt: string;
  updatedAt: string;
}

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

export interface AuthSession {
  sessionId: string; // UUID
  userId: string;    // UUID
  issuedAt: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  accountType: 'BUYER' | 'SELLER';
}

export interface AssignRoleRequest {
  role: 'BUYER' | 'SUPPORT' | 'ADMIN'; // SELLER cannot be assigned directly; requires application review
}

export interface SellerApplicationSummary {
  id: string;
  userId: string;
  businessName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  decidedAt?: string | null;
}
