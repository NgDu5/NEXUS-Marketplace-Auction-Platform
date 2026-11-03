import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import type { OrderDetail } from '../orders/types';

export type PaymentOutcome = 'SUCCEEDED' | 'FAILED' | 'UNKNOWN';

export interface StartedPayment { id: string; status: string; merchant_reference: string; requested_amount: string; provider_mode: string; payment_url?: string }

export type PayMethod = 'WALLET' | 'VNPAY';
export const startPayment = (order: Pick<OrderDetail, 'id' | 'payments'>, method: PayMethod) =>
  command<StartedPayment>('/orders/' + order.id + '/payments', { method }, 'POST', 'payment:' + order.id + ':' + method + ':' + (order.payments.length + 1));

export const simulatePayment = (paymentId: string, outcome: PaymentOutcome) => command('/demo/payments/' + paymentId + '/events', { outcome });

export const reconcilePayment = (paymentId: string, outcome: 'SUCCEEDED' | 'FAILED') => command('/demo/payments/' + paymentId + '/reconcile', { outcome });

export interface ReturnCheck { valid: boolean; reference: string | null; order_id: string | null; outcome: string | null; order_status: string | null; flow: 'ORDER_PAYMENT' | 'WALLET_TOPUP' | null; topup_id: string | null }
export const checkReturn = (query: string) => api<ReturnCheck>('/integrations/payment/VNPAY/return?' + query);

export interface ReviewAttempt { id: string; attempt_number: number; status: string; requested_amount: string; confirmed_amount: string | null; provider_transaction_id: string | null; verified_at: string | null }
export interface ReviewExtraCapture { id: string; payment_id: string; amount: string; event_at: string }
export interface RefundRow {
  id: string; order_id: string; order_number: string; amount: string; reason_code: string; status: 'REQUESTED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'; requested_at: string; processed_at: string | null;
  failure_note: string | null; requested_by: string | null; approved_by: string | null; case_id: string | null;
}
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
export const reconcileRefund = (id: string, outcome: 'SUCCEEDED' | 'FAILED') => command<RefundRow>('/operations/refunds/' + id + '/reconcile', { outcome });
