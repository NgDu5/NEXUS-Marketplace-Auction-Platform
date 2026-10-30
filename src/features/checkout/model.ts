import { ApiError } from '../../shared/api/client';
import type { Product } from '../catalog/types';
import type { CartLine, CheckoutLineBody } from './types';
import { big } from '../../shared/lib/format';

export const cartSubtotal = (items: readonly CartLine[]) => items.reduce((sum, i) => sum + big(i.price_amount) * big(i.quantity), 0n);
export const cartUnits = (items: readonly CartLine[]) => items.reduce((n, i) => n + i.quantity, 0);
export const shortLines = (items: readonly CartLine[]) => items.filter((i) => i.available_quantity < i.quantity || i.status !== 'ACTIVE');
export const cartLineBodies = (items: readonly CartLine[]): CheckoutLineBody[] => items.map((i) => ({ productId: i.product_id, quantity: i.quantity }));

export const quoteSignature = (lines: readonly CheckoutLineBody[], addressId: string) => JSON.stringify({ lines, addressId });

export const isQuoteRejection = (error: unknown) => error instanceof ApiError && ['OUT_OF_STOCK', 'QUOTE_EXPIRED', 'PICKUP_QUOTE_CHANGED', 'PRODUCT_UNAVAILABLE'].includes(error.code);

export const sellerNameOf = (items: readonly CartLine[], details: Record<string, Product | undefined>, fallback: string) =>
  (items[0] ? details[items[0].product_id]?.seller_name : undefined) || fallback;
