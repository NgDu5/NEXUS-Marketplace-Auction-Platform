import { ApiError } from '../../shared/api/client';
import type { Product } from '../catalog/types';
import type { CartLine, CheckoutLineBody } from './types';
import { big } from '../../shared/lib/format';

export interface SellerGroup { sellerId: string; sellerName: string; items: CartLine[] }

/** The saved lines of each shop, in the order the shops were first saved. */
export const groupBySeller = (items: readonly CartLine[]): SellerGroup[] => {
  const groups = new Map<string, SellerGroup>();
  for (const item of items) {
    const group = groups.get(item.seller_id) ?? { sellerId: item.seller_id, sellerName: item.seller_name || 'Cửa hàng', items: [] };
    group.items.push(item);
    groups.set(item.seller_id, group);
  }
  return [...groups.values()];
};

export interface CheckoutChoice { productId: string; shopId: string; qty: number; product?: Product }

/** What this checkout is for: one product bought directly, one shop's saved lines, or the whole cart while it holds a single shop (an order is one shop). */
export const checkoutItems = (cart: readonly CartLine[], choice: CheckoutChoice): CartLine[] => {
  if (choice.productId) {
    const p = choice.product;
    return p ? [{ id: p.id, product_id: p.id, quantity: choice.qty, title: p.title, price_amount: p.price_amount, main_image_ref: p.main_image_ref, seller_id: p.seller_id, seller_name: p.seller_name, status: p.status, available_quantity: p.available_quantity }] : [];
  }
  const lines = choice.shopId ? cart.filter((l) => l.seller_id === choice.shopId) : [...cart];
  return new Set(lines.map((l) => l.seller_id)).size > 1 ? [] : lines;
};

export const cartSubtotal = (items: readonly CartLine[]) => items.reduce((sum, i) => sum + big(i.price_amount) * big(i.quantity), 0n);
export const cartUnits = (items: readonly CartLine[]) => items.reduce((n, i) => n + i.quantity, 0);
export const shortLines = (items: readonly CartLine[]) => items.filter((i) => i.available_quantity < i.quantity || i.status !== 'ACTIVE');
export const cartLineBodies = (items: readonly CartLine[]): CheckoutLineBody[] => items.map((i) => ({ productId: i.product_id, quantity: i.quantity }));

export const quoteSignature = (lines: readonly CheckoutLineBody[], addressId: string, codes: readonly string[] = []) => JSON.stringify({ lines, addressId, codes });

export const isQuoteRejection = (error: unknown) => error instanceof ApiError && ['OUT_OF_STOCK', 'QUOTE_EXPIRED', 'PICKUP_QUOTE_CHANGED', 'PRODUCT_UNAVAILABLE', 'COUPON_CHANGED', 'COUPON_EXHAUSTED', 'COUPON_USED'].includes(error.code);

export const sellerNameOf = (items: readonly CartLine[], details: Record<string, Product | undefined>, fallback: string) =>
  (items[0] ? details[items[0].product_id]?.seller_name : undefined) || fallback;
