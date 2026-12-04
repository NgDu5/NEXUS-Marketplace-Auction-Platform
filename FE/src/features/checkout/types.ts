import type { PickupAddress } from '../inventory/types';

export interface CartLine {
  id: string; product_id: string; quantity: number; title: string; price_amount: string; main_image_ref: string; seller_id: string; status: string; available_quantity: number; seller_name?: string;
}

export interface CheckoutLineBody { productId: string; quantity: number }

export interface CheckoutDraft { items: CheckoutLineBody[]; addressId: string; couponCodes?: string[] }
export interface CheckoutBody extends CheckoutDraft { quoteReference: string }

export interface AppliedCoupon { code: string; kind: 'PERCENT' | 'AMOUNT' | 'FREESHIP'; amount: string; funded_by?: 'PLATFORM' | 'SELLER' }
export interface Quote { quoteReference: string; expiresAt: string; totalAmount: string; shippingFee: string; pickup: PickupAddress; mode: string; goodsAmount?: string; discountAmount?: string; shippingDiscount?: string; sellerDiscount?: string; coupons?: AppliedCoupon[] }
export interface AvailableCoupon { code: string; title: string; kind: 'PERCENT' | 'AMOUNT' | 'FREESHIP'; percent_bps: number | null; amount: string | null; max_discount: string | null; min_order: string; category_name: string | null; product_title?: string | null; ends_at: string; personal: boolean; left: number; shop?: boolean; new_buyer_only?: boolean; public_text?: string; unavailable_reason?: string | null }
