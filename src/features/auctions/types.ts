export type AuctionStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'WON' | 'NO_BIDS' | 'RESERVE_NOT_MET' | 'PAYMENT_EXPIRED' | 'CANCELLED';

export interface Auction {
  id: string; product_id: string; status: AuctionStatus; starting_price: string; bid_increment: string; starts_at: string; ends_at: string; highest_bid_id: string | null; winning_bid_id: string | null;
  product_title_snapshot: string; image_ref_snapshot: string; shipping_fee_snapshot: string; settled_at: string | null; winner_payment_due_at: string | null; seller_id: string; seller_name: string;
  highest_amount: string | null; bid_count: string; bidder_count: string; sku_snapshot: string; condition_snapshot: string; product_description_snapshot: string; created_at: string; event_id: string | null;
  buy_now_price: string | null; reserve_price: string | null; reserve_status: 'NONE' | 'NOT_MET' | 'MET'; buy_now_available: boolean; bought_now: boolean; auto_relist_remaining: number; relist_count: number; relist_of: string | null; estimated_value?: string | null;
}

export interface SellerAuction extends Auction { order_id: string | null }

export interface CandidateReason { code: string; message: string; next_step: string }
export interface AuctionCandidate {
  product_id: string; sku_code: string; title: string; main_image_ref: string; available_quantity: number;
  ever_stocked: boolean; eligible: boolean; reasons: CandidateReason[];
  sale_type?: 'DIRECT_SALE' | 'AUCTION_ONLY';
  estimated_value?: string | null;
}

export interface BidLine { sequence_number: number; amount: string; accepted_at: string; bidder_label: string; mine: boolean }

export interface AuctionDetail extends Auction { order_id?: string | null; bids: BidLine[]; extensions: AuctionExtension[]; server_time: string }

export interface AuctionExtension { bid_sequence: number; previous_ends_at: string; new_ends_at: string; created_at: string }

export type EventPhase = 'UPCOMING' | 'RUNNING' | 'BASE_ENDED';
export interface AuctionEvent { id: string; slot_key: string; kind: 'WEDNESDAY' | 'FRIDAY' | 'DEMO'; starts_at: string; base_ends_at: string; phase: EventPhase; lot_count: number; running_lots: number; server_time: string; moved_from?: string | null }
export interface AuctionMonthResult { month: string; created: number; total: number; events: AuctionEvent[] }

export interface EventQuota { event_id: string; limit: number; used: number; remaining: number }

export interface BidAccepted { id: string; auction_id: string; amount: string; sequence_number: number; accepted_at: string; ends_at: string; extended: boolean }

export interface AuctionDraftBody { productId: string; eventId: string; startingPrice: string; increment: string; reservePrice?: string; buyNowPrice?: string; autoRelist?: number }
export type AuctionEditBody = Omit<AuctionDraftBody, 'productId'>;
