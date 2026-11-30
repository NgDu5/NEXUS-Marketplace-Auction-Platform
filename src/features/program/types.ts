export interface Limits {
  level: number; level_name: string; verification_status: 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  lot_cap: string; day_cap: string; withdraw_day_cap: string; extra_hold_days: number; level_slot_cap: number; slots: number;
  auction_fee_bps: number; auction_min_fee: string; max_auto_relist: number; package_code: 'NONE' | 'VIP' | 'PRO'; package_expires_at: string | null;
}
export interface Progress { completed_orders: number; complaints: number; complaint_rate: number; days_since_first_sale: number; verified: boolean; enhanced: boolean; level_override: number | null; next_level: number | null; next_level_needs: string[] }
export interface Offer { code: 'VIP' | 'PRO'; name: string; price: string; days: number; slots: number; auction_fee_bps: number; max_auto_relist: number; purchasable: boolean; reason: string | null }
export interface ProgramOverview { limits: Limits; progress: Progress; offers: Offer[] }
export interface PackageBought { code: string; started_at: string; expires_at: string; price: string; available_after: string }

export interface SellerRow { seller_id: string; name: string; email: string; verification_status: string; requested_at: string | null; level: number; completed_orders: number }

export type HoldKind = 'VIOLATION' | 'HIGH_VALUE_REVIEW' | 'DAILY_LIMIT_REVIEW';
export interface HoldRow {
  id: string; order_id: string; order_number: string; seller_id: string; seller_name: string; kind: HoldKind; reason: string; goods_amount: string; placed_at: string; released_at: string | null; release_note: string | null;
  packing_photos: number; unboxing_photos: number; open_case: boolean;
}
export interface EvidenceRow { id: string; order_id: string; kind: 'PACKING' | 'UNBOXING'; uploader_id: string; media_ref: string; note: string | null; created_at: string }

/** The order staff are about to hold, found by its code. */
export interface HoldTarget { id: string; order_number: string; seller_name: string; total_amount: string; status: string; released: boolean; held: boolean }
