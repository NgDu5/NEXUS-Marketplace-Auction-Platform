import type { DeliveryStatus, OrderSummary, Shipment } from '../orders/types';

export const JOURNEY_STEPS: readonly [string, string, string][] = [['LABEL', 'Tạo phiếu gửi', 'receipt'], ['HANDED_OVER', 'Bàn giao bưu tá', 'handshake'], ['IN_TRANSIT', 'Trung chuyển', 'local_shipping'], ['DELIVERED', 'Giao thành công', 'location_on']];

const PROGRESS: Record<DeliveryStatus, number> = { AWAITING_HANDOFF: 0, HANDED_OVER: 1, IN_TRANSIT: 2, DELIVERED: 3, DELIVERY_FAILED: 2 };
export const journeyIndex = (ship: Pick<Shipment, 'delivery_status'>) => PROGRESS[ship.delivery_status] ?? 0;

export const CARRIER_EVENT_LABEL: Partial<Record<DeliveryStatus, string>> = { HANDED_OVER: 'Bưu tá quét tiếp nhận', IN_TRANSIT: 'Quét kho trung chuyển', DELIVERED: 'Ký nhận & giao thành công', DELIVERY_FAILED: 'Giao thất bại' };

/** Lists carrier events allowed by the current label-request and delivery states. */
export function nextCarrierEvents(ship: Pick<Shipment, 'request_status' | 'delivery_status'>): DeliveryStatus[] {
  if (ship.request_status !== 'SUCCEEDED') return [];
  if (ship.delivery_status === 'AWAITING_HANDOFF') return ['HANDED_OVER', 'DELIVERED'];
  if (ship.delivery_status === 'HANDED_OVER') return ['IN_TRANSIT', 'DELIVERED', 'DELIVERY_FAILED'];
  if (ship.delivery_status === 'IN_TRANSIT') return ['DELIVERED', 'DELIVERY_FAILED'];
  return [];
}

/** Oldest payment first inside each stage, so a card keeps its place and only moves between the two sections when its stage changes. */
const byPaidAt = (a: OrderSummary, b: OrderSummary) => (a.paid_at ?? a.created_at).localeCompare(b.paid_at ?? b.created_at) || a.id.localeCompare(b.id);

export function fulfillmentQueues(orders: readonly OrderSummary[]) {
  const paid = orders.filter((o) => o.status === 'PAID').sort(byPaidAt), preparing = orders.filter((o) => o.status === 'PREPARING').sort(byPaidAt), shipping = orders.filter((o) => o.status === 'IN_DELIVERY');
  return { paid, preparing, shipping, queue: [...paid, ...preparing], blocked: orders.filter((o) => o.payment_review_status === 'REQUIRED') };
}

export function shipmentCounts(list: readonly OrderSummary[]) {
  return {
    waiting: list.filter((x) => x.delivery_status === 'AWAITING_HANDOFF').length,
    moving: list.filter((x) => x.delivery_status === 'HANDED_OVER' || x.delivery_status === 'IN_TRANSIT').length,
    delivered: list.filter((x) => x.delivery_status === 'DELIVERED').length,
  };
}

export const shipmentEvents = (ship: Shipment): [string, string, string | null][] => [
  ['LABEL_CREATED', 'Tạo phiếu gửi', ship.created_at], ['HANDED_OVER', 'Bàn giao bưu tá', ship.handed_over_at], [ship.delivery_status, 'Sự kiện carrier gần nhất', ship.carrier_event_at], ['DELIVERED', 'Giao thành công', ship.delivered_at],
];
