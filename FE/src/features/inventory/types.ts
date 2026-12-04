export interface Stock { id: string; sku_code: string; title: string; on_hand_quantity: number; reserved_quantity: number; available_quantity: number; version: number; ever_stocked?: boolean }

export type MovementKind = 'INTAKE' | 'ADJUST' | 'RESERVE' | 'TRANSFER' | 'RELEASE' | 'SHIP';

export interface Movement {
  id: string; kind: MovementKind; quantity: number; delta_on_hand: number; delta_reserved: number; reason: string; occurred_at: string;
  reservation_id: string | null;
  by_user: boolean;
}

export type ReservationStatus = 'HELD' | 'CONFIRMED' | 'SHIPPED' | 'RELEASED';

export interface Reservation {
  id: string; status: ReservationStatus; quantity: number; expires_at: string | null; created_at: string; confirmed_at: string | null; released_at: string | null;
  shipped_at: string | null; transferred_at: string | null; auction_id: string | null; order_id: string | null; order_number: string | null; order_status: string | null;
}

export interface PickupAddress {
  id: string; user_id: string; label: string; contact_name: string; contact_phone: string; address_line: string; is_default: boolean; is_active: boolean; created_at: string; updated_at: string;
  province_code: string | null; province_name: string | null; ward_code: string | null; ward_name: string | null; street_line: string | null;
}

export interface PickupBody { label: string; contactName: string; contactPhone: string; provinceCode: string; wardCode: string; streetLine: string; address?: string; active?: boolean }
