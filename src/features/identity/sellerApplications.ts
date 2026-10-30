import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';

export type ApplicantType = 'INDIVIDUAL' | 'HOUSEHOLD' | 'BUSINESS';
export interface SellerApplication {
  id: string; status: 'SUBMITTED' | 'APPROVED' | 'REJECTED'; applicant_type: ApplicantType; shop_name: string; legal_name: string | null; tax_code: string | null; identity_number_masked: string | null;
  contact_name: string; contact_phone: string; pickup_address: string; payout_bank: string; payout_account_name: string; payout_account_masked: string; note: string | null;
  submitted_at: string; decided_at: string | null; decision_reason: string | null;
}
export interface SellerApplicationRow { applicant_id: string; applicant_name: string; applicant_email: string; application: SellerApplication }
export interface SellerApplicationBody {
  applicantType: ApplicantType; shopName: string; legalName?: string; taxCode?: string; identityNumber?: string; contactName: string; contactPhone: string; pickupAddress: string;
  payoutBank: string; payoutAccountName: string; payoutAccountNumber: string; note?: string;
}

export const sellerKeys = { mine: ['seller-application'] as const, queue: ['seller-applications'] as const };
export const myApplicationsQuery = () => queryOptions({ queryKey: sellerKeys.mine, queryFn: () => api<SellerApplication[]>('/me/seller-application') });
export const submitApplication = (body: SellerApplicationBody) => command<SellerApplication>('/me/seller-application', body);
export const applicationQueueQuery = (status: string) => queryOptions({ queryKey: [...sellerKeys.queue, status], queryFn: () => api<SellerApplicationRow[]>('/operations/seller-applications?status=' + encodeURIComponent(status)), refetchInterval: 15000 });
export const approveApplication = (id: string) => command('/operations/seller-applications/' + id + '/approve');
export const rejectApplication = (id: string, reason: string) => command('/operations/seller-applications/' + id + '/reject', { reason });

export const APPLICATION_STATUS: Record<string, string> = { SUBMITTED: 'Đang chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối' };
export const APPLICANT_TYPE: Record<ApplicantType, string> = { INDIVIDUAL: 'Cá nhân', HOUSEHOLD: 'Hộ kinh doanh', BUSINESS: 'Doanh nghiệp' };
