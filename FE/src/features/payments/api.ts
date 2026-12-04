import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import type { OrderDetail } from '../orders/types';

export interface StartedPayment { id: string; status: string; merchant_reference: string; requested_amount: string; provider_mode: string; payment_url?: string }

export type PayMethod = 'WALLET' | 'VNPAY';
export const startPayment = (order: Pick<OrderDetail, 'id' | 'payments'>, method: PayMethod) =>
  command<StartedPayment>('/orders/' + order.id + '/payments', { method }, 'POST', 'payment:' + order.id + ':' + method + ':' + (order.payments.length + 1));
/** Reopens the VNPAY gateway of a pending attempt by its id (whatever key created it): the server answers with the same attempt and reference, a freshly signed link and the ORIGINAL deadline. */
export const resumePayment = (paymentId: string) => command<StartedPayment>('/payments/' + paymentId + '/resume');

export interface ReturnCheck { valid: boolean; reference: string | null; order_id: string | null; outcome: string | null; order_status: string | null; flow: 'ORDER_PAYMENT' | 'WALLET_TOPUP' | 'SELLER_PACKAGE' | null; topup_id: string | null }
export const checkReturn = (query: string) => api<ReturnCheck>('/integrations/payment/VNPAY/return?' + query);

export interface ReviewAttempt { id: string; attempt_number: number; status: string; requested_amount: string; confirmed_amount: string | null; provider_transaction_id: string | null; verified_at: string | null }
export interface ReviewExtraCapture { id: string; payment_id: string; amount: string; event_at: string }
export interface RefundRow {
  id: string; order_id: string; order_number: string; amount: string; reason_code: string; status: 'REQUESTED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'; requested_at: string; processed_at: string | null;
  failure_note: string | null; requested_by: string | null; approved_by: string | null; case_id: string | null; provider_mode: 'SANDBOX' | 'SIMULATED' | 'WALLET' | null;
  buyer_name?: string; seller_name?: string; requested_by_name?: string | null; case_type?: string | null; case_detail?: string | null; decision?: string | null; decision_note?: string | null; evidence?: string[];
  manual_closure?: ManualClosure | null;
}
/** How an UNKNOWN VNPAY refund was closed by hand: the decision, the written evidence it rests on, and who took it. */
export interface ManualClosure { outcome: 'SUCCEEDED' | 'FAILED'; evidence_kind: EvidenceKind; evidence_ref: string; note: string; closed_by_name: string | null; closed_at: string }
export type EvidenceKind = 'VNPAY_PORTAL' | 'VNPAY_SUPPORT' | 'BANK_STATEMENT';
export const EVIDENCE_KIND: Record<EvidenceKind, string> = { VNPAY_PORTAL: 'Cổng merchant VNPAY (ảnh chụp, mã giao dịch hoàn)', VNPAY_SUPPORT: 'Văn bản của VNPAY (email, phiếu hỗ trợ)', BANK_STATEMENT: 'Sao kê ngân hàng' };
export interface ReviewDetail {
  order_id: string; order_number: string; order_status: string; total_amount: string; review_status: string; reason: string | null; opened_at: string | null; resolved_at: string | null; resolution: string | null; note: string | null;
  attempts: ReviewAttempt[]; extra_captures: ReviewExtraCapture[]; refunds: { id: string; payment_id: string; amount: string; reason_code: string; status: string }[]; allowed_decisions: string[];
}
export const REVIEW_DECISION: Record<string, string> = { REFUND_ALL: 'Hoàn toàn bộ số đã thu', CONFIRM_SINGLE_CAPTURE: 'Xác nhận một lần thu hợp lệ', REFUND_EXTRA_CAPTURES: 'Hoàn các lần thu thừa' };
export const reviewKeys = { detail: (id: string) => ['payment-review', id] as const, refunds: ['refunds'] as const };
export const reviewQuery = (orderId: string) => queryOptions({ queryKey: reviewKeys.detail(orderId), queryFn: () => api<ReviewDetail>('/operations/orders/' + orderId + '/payment-review') });
export const resolveReview = (orderId: string, decision: string, note: string) => command('/operations/orders/' + orderId + '/payment-review/resolve', { decision, note });

export const refundsQuery = (status: string) => queryOptions({ queryKey: [...reviewKeys.refunds, status], queryFn: () => api<RefundRow[]>('/operations/refunds' + (status ? '?status=' + status : '')), refetchInterval: 15000 });
export const approveRefund = (id: string) => command<RefundRow>('/operations/refunds/' + id + '/approve');
/** Closes an UNKNOWN VNPAY refund by hand. The server enforces the rules (another administrator, written evidence); nothing is sent to VNPAY. */
export const closeRefundByHand = (id: string, body: { outcome: string; evidenceKind: string; evidenceRef: string; note: string }) => command<RefundRow>('/operations/refunds/' + id + '/manual-close', body);
