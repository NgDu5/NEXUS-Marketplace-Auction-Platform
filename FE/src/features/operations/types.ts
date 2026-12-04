import type { CaseType } from '../aftersales/api';
import type { DeliveryStatus, OrderStatus, PaymentReviewStatus, PaymentStatus, ShipmentRequestStatus } from '../orders/types';

export interface ExceptionRow {
  id: string; order_number: string; status: OrderStatus; payment_review_status: PaymentReviewStatus; delivery_status: DeliveryStatus | null; request_status: ShipmentRequestStatus | null;
  payment_status: PaymentStatus | null; payment_id: string | null; shipment_id: string | null;
}

export type ReconciliationKind = 'all' | 'payment' | 'shipping' | 'case';
export type ReconciliationReason = CaseType | 'PAYMENT_REVIEW' | 'PAYMENT_UNKNOWN' | 'LABEL_FAILED' | 'LABEL_PENDING'
  | 'DELIVERY_FAILED' | 'CARRIER_EXCEPTION' | 'CARRIER_MISMATCH' | 'HANDOFF_OVERDUE';

export interface ReconciliationRow {
  kind: Exclude<ReconciliationKind, 'all'>;
  reason: ReconciliationReason;
  order_id: string;
  order_number: string;
  case_id: string | null;
  provider: string | null;
  since: string;
  due_at: string | null;
  last_synced_at: string | null;
}

export interface ReconciliationPage { rows: ReconciliationRow[]; has_more: boolean }

export type ActorRole = 'SYSTEM' | 'BUYER' | 'SELLER' | 'OPERATIONS';

export interface OrderEvent {
  id: string; action: string; old_state: string | null; new_state: string | null; reason: string | null; occurred_at: string; actor_kind: 'SYSTEM' | 'USER'; actor_role: ActorRole;
  payment_event: boolean; shipment_event: boolean; auction_event: boolean;
}

export interface AuditEntry {
  id: string; action: string; actor_id: string | null; actor_kind: 'SYSTEM' | 'USER';
  old_state: string | null; new_state: string | null; occurred_at: string; details: string; reason: string | null;
  product_id: string | null; order_id: string | null; payment_id: string | null; auction_id: string | null; shipment_id: string | null;
  actor_name?: string | null; order_number?: string | null;
}
