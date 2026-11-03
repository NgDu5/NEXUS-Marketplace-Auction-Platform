import type { OrderStatus, PaymentAttempt } from '../orders/types';

export type ReturnView = 'PAID' | 'REFUNDED' | 'CANCELLED_PAID' | 'CANCELLED_UNPAID' | 'WAITING' | 'GATEWAY_CANCELLED' | 'FAILED';

const COLLECTED: readonly string[] = ['PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED'] satisfies OrderStatus[];

/** Derives the return screen state from persisted order/payment data and the gateway outcome. */
export function returnView(status: OrderStatus | string | null | undefined, payments: readonly Pick<PaymentAttempt, 'status'>[] | undefined, gatewayOutcome: string | null | undefined): ReturnView {
  if (status && COLLECTED.includes(status)) return 'PAID';
  if (status === 'REFUNDED') return 'REFUNDED';
  if (status === 'CANCELLED') return payments?.some((p) => p.status === 'SUCCEEDED') ? 'CANCELLED_PAID' : 'CANCELLED_UNPAID';
  if (gatewayOutcome === 'AWAITING_CONFIRMATION' || gatewayOutcome === 'SUCCEEDED') return 'WAITING';
  return gatewayOutcome === 'CANCELLED' ? 'GATEWAY_CANCELLED' : 'FAILED';
}
