import { queryOptions, type QueryClient } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { expectShape, isRecord } from '../../shared/api/guards';
import type { OrderDetail } from '../orders/types';
import type { AvailableCoupon, CartLine, CheckoutDraft, Quote } from './types';

export const checkoutKeys = { cart: ['cart'] as const, coupons: ['coupons-available'] as const };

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

export const availableCouponsQuery = (seller = '', enabled = true) => queryOptions({ queryKey: [...checkoutKeys.coupons, seller], queryFn: () => api<AvailableCoupon[]>('/coupons/available' + (seller ? '?seller=' + seller : '')), enabled });

export const requestQuote = async (draft: CheckoutDraft): Promise<Quote> => expectShape(await command<unknown>('/checkout/quote', draft), isQuote, 'báo giá');

const isOrder = (v: unknown): v is Pick<OrderDetail, 'id'> => isRecord(v) && typeof v.id === 'string';

export const orderIdOf = (result: unknown): string => expectShape(result, isOrder, 'đơn hàng').id;

export interface AdminCoupon {
  id: string; code: string; title: string; kind: 'PERCENT' | 'AMOUNT' | 'FREESHIP'; percent_bps: number | null; amount: string | null; max_discount: string | null; min_order: string; category_id: string | null; category_name: string | null;
  user_id: string | null; grant_on: string | null; template: boolean; starts_at: string; ends_at: string; total_limit: number | null; per_user_limit: number; used_count: number; status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'INACTIVE' | 'ENDED'; phase: string;
  new_buyer_only: boolean; public_text: string; product_id: string | null; product_title: string | null;
}
/** What the maker sees before publishing: the buyer's text, worked examples, who pays and the most it can cost. */
export interface CouponPreview {
  public_text: string; samples: { cart: string; applies: boolean; discount: string; buyer_pays: string }[]; payer: string; max_per_use: string | null; max_total_cost: string | null; warnings: string[];
}
export interface CouponReport {
  coupons: { code: string; title: string; kind: string; redemptions: number; released: number; discount_total: string }[];
  months: { month: string; orders: number; goods: string; discount: string; shipping_discount: string; seller_shipping_discount?: string; commission: string; net: string }[];
}
export const adminCouponsKeys = { list: ['admin-coupons'] as const, report: ['admin-coupons', 'report'] as const, shop: ['shop-coupons'] as const, shopReport: ['shop-coupons', 'report'] as const };
export const couponsListQuery = (shop: boolean) => queryOptions({ queryKey: shop ? adminCouponsKeys.shop : adminCouponsKeys.list, queryFn: () => api<AdminCoupon[]>(shop ? '/seller/coupons' : '/admin/coupons') });
export const shopCouponReportQuery = () => queryOptions({ queryKey: adminCouponsKeys.shopReport, queryFn: () => api<CouponReport['coupons']>('/seller/coupons/report') });
export const createShopCoupon = (body: Record<string, unknown>) => command<AdminCoupon>('/seller/coupons', body);
export const updateShopCoupon = (id: string, body: Record<string, unknown>) => command<AdminCoupon>('/seller/coupons/' + id, body, 'PATCH');
export const couponReportQuery = () => queryOptions({ queryKey: adminCouponsKeys.report, queryFn: () => api<CouponReport>('/admin/coupons/report') });
export const createCoupon = (body: Record<string, unknown>) => command<AdminCoupon>('/admin/coupons', body);
export const updateCoupon = (id: string, body: Record<string, unknown>) => command<AdminCoupon>('/admin/coupons/' + id, body, 'PATCH');

const base = (shop: boolean) => (shop ? '/seller/coupons' : '/admin/coupons');
export const previewCoupon = (shop: boolean, body: Record<string, unknown>) => command<CouponPreview>(base(shop) + '/preview', body);
export const suggestCouponCode = (shop: boolean) => api<{ code: string }>(base(shop) + '/suggest-code');
export const saveCoupon = (shop: boolean, body: Record<string, unknown>) => command<AdminCoupon>(base(shop), body);
export const editDraftCoupon = (shop: boolean, id: string, body: Record<string, unknown>) => command<AdminCoupon>(base(shop) + '/' + id, body, 'PUT');
export const publishCoupon = (shop: boolean, id: string) => command<AdminCoupon>(base(shop) + '/' + id + '/publish');
export const deleteDraftCoupon = (shop: boolean, id: string) => command<{ deleted: boolean }>(base(shop) + '/' + id, undefined, 'DELETE');
