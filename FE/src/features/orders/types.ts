import type { ProductCondition } from '../catalog/types';

export type OrderStatus = 'AWAITING_PAYMENT' | 'PAID' | 'PREPARING' | 'IN_DELIVERY' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
export type OrderSource = 'FIXED_PRICE' | 'AUCTION';
export type PaymentReviewStatus = 'NONE' | 'REQUIRED';
export type PaymentStatus = 'INITIATED' | 'PENDING' | 'UNKNOWN' | 'SUCCEEDED' | 'FAILED';
export type ShipmentRequestStatus = 'INITIATED' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN';
export type DeliveryStatus = 'AWAITING_HANDOFF' | 'HANDED_OVER' | 'IN_TRANSIT' | 'DELIVERED' | 'DELIVERY_FAILED';

export interface OrderSummary {
  id: string; order_number: string; buyer_id: string; seller_id: string; seller_name_snapshot: string; source: OrderSource; auction_id: string | null; status: OrderStatus;
  payment_review_status: PaymentReviewStatus; total_amount: string; shipping_fee: string; goods_amount?: string; discount_amount?: string; shipping_discount?: string; seller_discount?: string; created_at: string; payment_due_at: string; paid_at: string | null; completed_at: string | null;
  recipient_name: string; first_title: string | null; first_image: string | null; first_sku: string | null;
  item_count: string;
  delivery_status: DeliveryStatus | null; shipment_request_status: ShipmentRequestStatus | null; tracking_code: string | null; payment_status: PaymentStatus | null;
}

export interface OrderItem {
  id: string; order_id: string; product_id: string; line_number: number; quantity: number; sku_snapshot: string; product_title_snapshot: string; product_description_snapshot: string;
  condition_snapshot: ProductCondition; image_ref_snapshot: string; unit_price_snapshot: string; product_version_snapshot: number;
}

export interface PaymentAttempt {
  id: string; status: PaymentStatus; requested_amount: string; confirmed_amount: string | null; provider_mode: string; merchant_reference: string; initiated_at: string; reconciliation_due_at: string | null;
}

export interface Shipment {
  id: string; order_id: string; carrier_code: string; provider_mode: string; request_reference: string; request_hash: string; tracking_code: string | null;
  request_status: ShipmentRequestStatus; delivery_status: DeliveryStatus; carrier_event_at: string | null; last_synced_at: string | null; handed_over_at: string | null; delivered_at: string | null;
  version: number; created_at: string; updated_at: string; carrier_status?: string | null; failure_reason?: string | null;
}

export interface Invoice {
  id: string; order_id: string; invoice_number: string; document_kind: string; issued_at: string; seller_name_snapshot: string; buyer_name_snapshot: string;
  seller_address_snapshot: string; buyer_address_snapshot: string;
}

export interface OrderDetail {
  id: string; order_number: string; buyer_id: string; seller_id: string; source: OrderSource; auction_id: string | null; checkout_key: string | null; request_hash: string | null; status: OrderStatus;
  payment_review_status: PaymentReviewStatus; payment_review_reason: string | null; payment_review_opened_at: string | null; total_amount: string; shipping_fee: string; goods_amount?: string;
  discount_amount?: string; shipping_discount?: string; seller_discount?: string; seller_shipping_discount?: string;
  shipping_quote_reference: string; payment_due_at: string; recipient_name: string; recipient_phone: string; delivery_address: string; delivery_country: string; pickup_address_id: string;
  pickup_contact_name_snapshot: string; pickup_contact_phone_snapshot: string; pickup_address_snapshot: string; paid_at: string | null; completed_at: string | null; cancelled_at: string | null;
  cancel_reason: string | null; version: number; created_at: string; seller_name_snapshot: string;
  delivered_at: string | null; receipt_due_at: string | null; handoff_due_at: string | null; refunded_at: string | null;
  items: OrderItem[]; payments: PaymentAttempt[]; shipment: Shipment | null; invoice: Invoice | null;
}

export interface InvoiceDetail extends Invoice {
  order: {
    order_number: string; total_amount: string; shipping_fee: string; recipient_name: string; recipient_phone: string; delivery_address: string; pickup_address_snapshot: string;
    discount_amount?: string; seller_discount?: string; shipping_discount?: string; seller_shipping_discount?: string;
  };
  items: { sku_snapshot: string; product_title_snapshot: string; quantity: number; unit_price_snapshot: string }[];
}

export type OrderListView = 'buy' | 'sell' | 'operations' | 'mine';
