import type { PickupAddress } from '../inventory/types';

export interface CartLine {
  id: string; product_id: string; quantity: number; title: string; price_amount: string; main_image_ref: string; seller_id: string; status: string; available_quantity: number;
}

export interface CheckoutLineBody { productId: string; quantity: number }

export interface CheckoutDraft { items: CheckoutLineBody[]; addressId: string }
export interface CheckoutBody extends CheckoutDraft { quoteReference: string }

export interface Quote { quoteReference: string; expiresAt: string; totalAmount: string; shippingFee: string; pickup: PickupAddress; mode: string }
