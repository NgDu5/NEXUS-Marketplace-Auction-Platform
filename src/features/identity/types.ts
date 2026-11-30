export type AccountStatus = 'ACTIVE' | 'DISABLED';
export type Role_ = 'BUYER' | 'SELLER' | 'SUPPORT' | 'ADMIN';
export const ROLE_CODES: readonly Role_[] = ['BUYER', 'SELLER', 'SUPPORT', 'ADMIN'];

export interface Profile {
  id: string; email: string; full_name: string; phone: string; delivery_address: string | null;
  status: AccountStatus; version: number;
  role: Role_;
  seller_approved: boolean | null;
  permissions: string[];
}

export interface OtpChallenge {
  challengeId: string; purpose: 'REGISTER' | 'LOGIN' | 'RESET'; maskedEmail: string; expiresAt: string; resendAvailableAt: string;
  expiresInSeconds: number; resendInSeconds: number; resendsLeft: number; codeLength: number;
}

/** Either a session, or (when the e-mail code step is on) only the challenge to answer. */
export interface LoginResult { token?: string; refreshToken?: string; accessExpiresAt?: string; sessionId?: string; expiresAt?: string; credentialMode?: string; challenge?: OtpChallenge }

export interface RegisterResult { id?: string; message: string; challenge?: OtpChallenge }
export interface ForgotResult { message: string; challenge: OtpChallenge }
export interface ResetGrant { token: string; expiresAt: string }
export interface AuthProviders { google: { enabled: boolean; clientId: string | null }; otp: { enabled: boolean; codeLength: number } }

export interface AuthSession { id: string; issued_at: string; last_seen_at: string; expires_at: string; revoked_at: string | null }

export type SessionState = 'CURRENT' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export interface Role { id: string; code: string; name: string; description: string | null; is_active: boolean; permissions: string[] }
export interface Permission { code: string; description: string; is_active: boolean }
export interface UserRow { id: string; email: string; full_name: string; status: AccountStatus; role: Role_; seller_approved: boolean | null }

export interface RegisterBody { email: string; password: string; fullName: string; phone: string; acceptTerms?: boolean }
export interface SellerRegisterBody extends RegisterBody { accountType: 'SELLER'; application: import('./sellerApplications').SellerApplicationBody }
export interface ProfileBody { fullName: string; phone: string }

export interface Address {
  id: string; label: string; recipient_name: string; recipient_phone: string; province_code: string; province_name: string; ward_code: string; ward_name: string;
  street_line: string; full_address: string; is_default: boolean; is_active: boolean;
}
export interface Province { code: string; name: string; supported: boolean }
export interface Ward { code: string; name: string }
export interface AddressBody { label?: string; recipientName: string; recipientPhone: string; provinceCode: string; wardCode: string; streetLine: string; makeDefault: boolean }
