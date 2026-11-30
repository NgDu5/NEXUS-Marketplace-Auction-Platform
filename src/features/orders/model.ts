import type { Workspace } from '../identity/hooks/useSession';
import type { OrderDetail, OrderListView, OrderStatus, OrderSummary, PaymentAttempt, PaymentStatus, Shipment } from './types';
import { big } from '../../shared/lib/format';

export const UNRESOLVED: readonly PaymentStatus[] = ['INITIATED', 'PENDING', 'UNKNOWN', 'SUCCEEDED'];

export type HoldPhase = 'HELD' | 'CONFIRMED' | 'SHIPPED' | 'RELEASED';
/** Maps the order lifecycle status to the corresponding inventory-hold phase. */
export const holdPhase = (status: OrderStatus): HoldPhase => ({ AWAITING_PAYMENT: 'HELD', PAID: 'CONFIRMED', PREPARING: 'CONFIRMED', IN_DELIVERY: 'SHIPPED', DELIVERED: 'SHIPPED', COMPLETED: 'SHIPPED', CANCELLED: 'RELEASED', REFUNDED: 'RELEASED' } as const)[status];
export const holdLabel: Record<HoldPhase, string> = { HELD: 'Đang giữ chờ thanh toán', CONFIRMED: 'Đã xác nhận giữ', SHIPPED: 'Đã xuất bàn giao', RELEASED: 'Đã nhả về khả dụng' };

export const latestPayment = (o: Pick<OrderDetail, 'payments'>): PaymentAttempt | undefined => o.payments[o.payments.length - 1];
export const unresolvedPayments = (o: Pick<OrderDetail, 'payments'>) => o.payments.filter((p) => UNRESOLVED.includes(p.status));

/** The goods at their full price; with a platform coupon the order total is lower, but the goods the seller sold are not. */
export const goodsAmount = (o: Pick<OrderDetail | OrderSummary, 'total_amount' | 'shipping_fee'> & { goods_amount?: string }) => (o.goods_amount ? big(o.goods_amount) : big(o.total_amount) - big(o.shipping_fee));

export const viewFor = (w: Workspace | null): OrderListView => (w === 'seller' ? 'sell' : w === 'operations' || w === 'admin' ? 'operations' : 'buy');

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'Chờ thanh toán',
  PAID: 'Đang chuẩn bị',
  PREPARING: 'Đang chuẩn bị',
  IN_DELIVERY: 'Đang giao',
  DELIVERED: 'Đã giao',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
  REFUNDED: 'Đã hoàn tiền',
};

export const orderStatusLabel = (status: OrderStatus): string =>
  ORDER_STATUS_LABELS[status] ?? status;

export const ORDER_FILTERS: readonly [string, string, readonly OrderStatus[]][] = [
  ['all', 'Tất cả đơn hàng', []],
  ['AWAITING_PAYMENT', 'Chờ thanh toán', ['AWAITING_PAYMENT']],
  ['PROCESSING', 'Đang chuẩn bị', ['PAID', 'PREPARING']],
  ['IN_DELIVERY', 'Đang giao', ['IN_DELIVERY']],
  ['DELIVERED', 'Đã giao', ['DELIVERED']],
  ['COMPLETED', 'Hoàn tất', ['COMPLETED']],
  ['CANCELLED', 'Đã hủy', ['CANCELLED']],
  ['REFUNDED', 'Đã hoàn tiền', ['REFUNDED']],
  ['REVIEW', 'Cần đối soát', []],
];

export function filterOrders(all: readonly OrderSummary[], filter: string, text: string): OrderSummary[] {
  const statuses = ORDER_FILTERS.find((f) => f[0] === filter)?.[2] ?? [];
  const needle = text.trim().toLowerCase();
  return all.filter((o) => (filter === 'REVIEW' ? o.payment_review_status === 'REQUIRED' : !statuses.length || statuses.includes(o.status))
    && (!needle || ((o.order_number ?? '') + ' ' + (o.first_title ?? '') + ' ' + (o.first_sku ?? '')).toLowerCase().includes(needle)));
}

export function orderTotals(all: readonly OrderSummary[]) {
  return {
    totalValue: all.filter((o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED').reduce((sum, o) => sum + big(o.total_amount), 0n),
    awaiting: all.filter((o) => o.status === 'AWAITING_PAYMENT').length,
    review: all.filter((o) => o.payment_review_status === 'REQUIRED').length,
  };
}

export const countFor = (all: readonly OrderSummary[], key: string, statuses: readonly OrderStatus[], review: number) =>
  key === 'all' ? all.length : key === 'REVIEW' ? review : all.filter((o) => statuses.includes(o.status)).length;

export function derivedSteps(o: Pick<OrderDetail, 'created_at' | 'paid_at' | 'completed_at' | 'cancelled_at'> & Partial<Pick<OrderDetail, 'delivered_at' | 'refunded_at'>>, ship: Pick<Shipment, 'handed_over_at' | 'delivered_at'> | null): [string, string | null | undefined, string][] {
  const steps: [string, string | null | undefined, string][] = [['Đặt đơn & giữ hàng', o.created_at, 'receipt_long'], ['Thanh toán đã xác minh', o.paid_at, 'payments'], ['Bàn giao vận chuyển', ship?.handed_over_at, 'local_shipping'], ['Đã giao hàng', o.delivered_at ?? ship?.delivered_at, 'inventory'], ['Hoàn tất (người mua xác nhận hoặc hết hạn khiếu nại)', o.completed_at, 'task_alt'], ['Đã hoàn tiền', o.refunded_at, 'currency_exchange'], ['Đã hủy', o.cancelled_at, 'cancel']];
  return steps.filter(([, at], i) => at || i < 5).filter(([l, at]) => (l !== 'Đã hủy' && l !== 'Đã hoàn tiền') || at);
}

export const tileTone = (code: string) => (['UNKNOWN', 'REQUIRED', 'FAILED', 'DELIVERY_FAILED'].includes(code) ? 'text-error'
  : ['COMPLETED', 'DELIVERED', 'SUCCEEDED', 'PAID', 'SHIPPED', 'CONFIRMED', 'REFUNDED'].includes(code) ? 'text-tertiary'
  : code === 'NONE' || code === 'CANCELLED' || code === 'RELEASED' ? 'text-on-surface-variant' : 'text-primary');

export const backTo = (w: Workspace | null) => (w === 'seller' ? 'seller/fulfillment' : w === 'operations' ? 'operations' : w === 'admin' ? 'operations/orders' : 'orders');
