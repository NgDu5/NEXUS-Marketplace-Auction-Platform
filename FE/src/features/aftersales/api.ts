import { queryOptions } from '@tanstack/react-query';
import { api, command, upload } from '../../shared/api/client';

export type CaseType = 'COMPLAINT' | 'CANCEL_REQUEST' | 'DELIVERY_FAILURE' | 'SELLER_OVERDUE' | 'SELLER_UNAVAILABLE';
export type CaseStatus = 'OPEN' | 'IN_REVIEW' | 'AWAITING_RETURN' | 'RESOLVED';
export type ReturnStatus = 'REQUESTED' | 'SHIPPED_BACK' | 'RECEIVED';
export type ComplaintKind = 'DAMAGED' | 'NOT_AS_DESCRIBED' | 'MISSING_ITEM' | 'NOT_RECEIVED' | 'OTHER';

export interface CaseSummary {
  id: string; order_id: string; order_number: string; case_type: CaseType; status: CaseStatus; summary: string; opened_at: string; due_at: string | null; overdue: boolean;
  assigned: boolean; mine: boolean; decision: string | null; return_status: ReturnStatus | null;
}
export interface CaseNote { id: string; kind: 'BUYER' | 'SELLER' | 'STAFF' | 'SYSTEM'; author_name: string; body: string; created_at: string }
export interface CaseEvidence { id: string; ref: string; side: 'BUYER' | 'SELLER' | 'STAFF'; created_at: string }
export interface CaseRefund { id: string; status: 'REQUESTED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'; amount: string; provider_mode: 'WALLET' | 'SANDBOX' | 'SIMULATED' }
export interface CaseOrderBrief {
  id: string; order_number: string; status: string; total_amount: string; buyer_name: string; seller_name: string; paid_at: string | null; delivered_at: string | null; first_title: string | null; return_address: string | null;
}
export interface CaseDetail {
  header: CaseSummary; complaint_kind: ComplaintKind | null; detail: string | null; seller_response: string | null; seller_responded_at: string | null; assignee_name: string | null; assigned_at: string | null;
  return_note: string | null; return_updated_at: string | null; decision_note: string | null; decided_at: string | null; order: CaseOrderBrief; notes: CaseNote[]; evidence: CaseEvidence[]; refunds?: CaseRefund[]; allowed_decisions: string[];
}

/** Stable query keys keep order, seller, operations-queue, and detail caches distinct. */
export const caseKeys = { all: ['cases'] as const, ofOrder: (id: string) => ['cases', 'order', id] as const, buyer: (id?: string) => ['cases', 'buyer', id] as const, seller: ['cases', 'seller'] as const, queue: ['cases', 'queue'] as const, detail: (id: string) => ['cases', 'detail', id] as const };

export const CASE_TYPE: Record<CaseType, string> = { COMPLAINT: 'Khiếu nại', CANCEL_REQUEST: 'Yêu cầu hủy đơn', DELIVERY_FAILURE: 'Giao hàng thất bại', SELLER_OVERDUE: 'Người bán quá hạn bàn giao', SELLER_UNAVAILABLE: 'Người bán không còn bán' };
export const CASE_STATUS: Record<CaseStatus, string> = { OPEN: 'Mới mở', IN_REVIEW: 'Đang xử lý', AWAITING_RETURN: 'Chờ trả hàng', RESOLVED: 'Đã đóng' };
export const RETURN_STATUS: Record<ReturnStatus, string> = { REQUESTED: 'Yêu cầu trả hàng', SHIPPED_BACK: 'Đã gửi trả', RECEIVED: 'Người bán đã nhận' };
export const COMPLAINT_KIND: Record<ComplaintKind, string> = { DAMAGED: 'Hàng hư hỏng', NOT_AS_DESCRIBED: 'Không đúng mô tả', MISSING_ITEM: 'Thiếu hàng', NOT_RECEIVED: 'Chưa nhận được hàng', OTHER: 'Lý do khác' };
export const DECISION: Record<string, string> = {
  REJECT: 'Bác bỏ khiếu nại', REFUND_NO_RETURN: 'Hoàn tiền, không cần trả hàng', REQUIRE_RETURN: 'Yêu cầu trả hàng trước khi hoàn tiền', ACCEPT_RETURN: 'Chấp nhận hàng trả — hoàn tiền', REJECT_RETURN: 'Từ chối hàng trả',
  APPROVE_CANCEL: 'Đồng ý hủy đơn và hoàn tiền', REJECT_CANCEL: 'Từ chối hủy đơn', CONFIRM_RETURNED_REFUND: 'Hàng đã về — hoàn tiền', REFUND_NOT_RETURNED: 'Hoàn tiền (hàng không về)',
  CANCEL_AND_REFUND: 'Hủy đơn và hoàn tiền', EXTEND_HANDOFF: 'Gia hạn thời gian bàn giao',
};

export const orderCasesQuery = (orderId: string) => queryOptions({ queryKey: caseKeys.ofOrder(orderId), queryFn: () => api<CaseSummary[]>('/orders/' + orderId + '/cases'), refetchInterval: 15000 });
export const buyerCasesQuery = (buyerId?: string) => queryOptions({ queryKey: caseKeys.buyer(buyerId), queryFn: () => api<CaseSummary[]>('/cases'), enabled: !!buyerId, refetchInterval: 15000 });
export const sellerCasesQuery = () => queryOptions({ queryKey: caseKeys.seller, queryFn: () => api<CaseSummary[]>('/seller/cases'), refetchInterval: 15000 });
export const caseQueueQuery = (state: string, type: string, owner: string, caseId?: string) => queryOptions({
  queryKey: [...caseKeys.queue, state, type, owner, caseId],
  queryFn: () => api<CaseSummary[]>('/operations/cases?' + new URLSearchParams({
    state, owner, ...(type ? { type } : {}), ...(caseId ? { caseId } : {}),
  })), refetchInterval: 15000,
});
export const caseDetailQuery = (id: string) => queryOptions({ queryKey: caseKeys.detail(id), queryFn: () => api<CaseDetail>('/operations/cases/' + id), refetchInterval: 15000 });

export const openComplaint = (orderId: string, kind: ComplaintKind, description: string, evidence: string[]) => command<CaseDetail>('/orders/' + orderId + '/complaints', { kind, description, evidence });
/** Uploads one photo for a complaint about this order and returns the link to attach to it. */
export const uploadComplaintEvidence = (orderId: string, file: File) => upload<{ url: string }>('/orders/' + orderId + '/complaint-evidence', file);
export const openCancelRequest = (orderId: string, reason: string, evidence: string[] = []) => command<CaseDetail>('/orders/' + orderId + '/cancel-request', { reason, evidence });
export const returnShipped = (caseId: string, text: string) => command<CaseDetail>('/cases/' + caseId + '/return/shipped', { text });
export const respondToCase = (caseId: string, text: string, evidence: string[] = []) => command<CaseDetail>('/seller/cases/' + caseId + '/respond', { text, evidence });
export const uploadSellerEvidence = (caseId: string, file: File) => upload<{ url: string }>('/seller/cases/' + caseId + '/evidence', file);
export const myCaseQuery = (id: string) => queryOptions({ queryKey: [...caseKeys.all, 'mine', id], queryFn: () => api<CaseDetail>('/cases/' + id), refetchInterval: 15000 });
export const acceptCancel = (caseId: string, text: string) => command<CaseDetail>('/seller/cases/' + caseId + '/accept-cancel', { text });
export const returnReceived = (caseId: string, text: string) => command<CaseDetail>('/seller/cases/' + caseId + '/return/received', { text });
export const claimCase = (caseId: string) => command<CaseDetail>('/operations/cases/' + caseId + '/claim');
export const addCaseNote = (caseId: string, text: string) => command<CaseDetail>('/operations/cases/' + caseId + '/notes', { text });
export const decideCase = (caseId: string, decision: string, note: string) => command<CaseDetail>('/operations/cases/' + caseId + '/decide', { decision, note });
