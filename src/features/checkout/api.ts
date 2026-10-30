import { queryOptions, type QueryClient } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { expectShape, isRecord } from '../../shared/api/guards';
import type { OrderDetail } from '../orders/types';
import type { CartLine, CheckoutDraft, Quote } from './types';

export const checkoutKeys = { cart: ['cart'] as const };

export const CHECKOUT_PURPOSE = 'checkout';
export const CHECKOUT_URL = '/checkout';

export const cartQuery = () => queryOptions({ queryKey: checkoutKeys.cart, queryFn: () => api<CartLine[]>('/me/cart') });

export const putCartLine = (productId: string, quantity: number) => command('/me/cart', { productId, quantity }, 'PUT');

export async function addToCart(client: QueryClient, productId: string, delta: number) {
  const lines = await client.fetchQuery({ ...cartQuery(), staleTime: 0 });
  const current = lines.find((l) => l.product_id === productId)?.quantity ?? 0;
  return putCartLine(productId, current + delta);
}

export const removeCartLine = (itemId: string) => command('/me/cart/items/' + itemId, undefined, 'DELETE');

const isQuote = (v: unknown): v is Quote => isRecord(v) && typeof v.quoteReference === 'string' && typeof v.expiresAt === 'string' && typeof v.totalAmount === 'string' && typeof v.shippingFee === 'string' && isRecord(v.pickup);

export const requestQuote = async (draft: CheckoutDraft): Promise<Quote> => expectShape(await command<unknown>('/checkout/quote', draft), isQuote, 'báo giá');

const isOrder = (v: unknown): v is Pick<OrderDetail, 'id'> => isRecord(v) && typeof v.id === 'string';

export const orderIdOf = (result: unknown): string => expectShape(result, isOrder, 'đơn hàng').id;
