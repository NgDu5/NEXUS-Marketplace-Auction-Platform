import { queryOptions, type QueryKey } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { auctionKeys } from '../auctions/keys';
import { catalogKeys } from '../catalog/api';
import { inventoryKeys } from '../inventory/api';
import { operationsKeys } from '../operations/api';
import type { OrderEvent } from '../operations/types';
import type { InvoiceDetail, OrderDetail, OrderListView, OrderSummary } from './types';

export const orderKeys = {
  lists: ['orders'] as const,
  list: (view: OrderListView) => ['orders', view] as const,
  detail: (id: string) => ['order', id] as const,
  events: (id: string) => ['order-events', id] as const,
  invoice: (id: string) => ['invoice', id] as const,
};

export const ordersQuery = (view: OrderListView, refetchInterval?: number) => queryOptions({
  queryKey: orderKeys.list(view), queryFn: () => api<OrderSummary[]>('/orders?view=' + view), refetchInterval,
});

export const orderQuery = (id: string, refetchInterval?: number, enabled = true) => queryOptions({
  queryKey: orderKeys.detail(id), queryFn: () => api<OrderDetail>('/orders/' + id), refetchInterval, enabled,
});

export const orderEventsQuery = (id: string) => queryOptions({
  queryKey: orderKeys.events(id), queryFn: () => api<OrderEvent[]>('/operations/orders/' + id + '/events'), refetchInterval: 15000,
});

export const invoiceQuery = (id: string) => queryOptions({ queryKey: orderKeys.invoice(id), queryFn: () => api<InvoiceDetail>('/orders/' + id + '/invoice') });

export const cancelOrder = (id: string) => command('/orders/' + id + '/cancel');

export const confirmReceipt = (id: string) => command<OrderDetail>('/orders/' + id + '/confirm-receipt');

export const orderEffects = (id?: string): QueryKey[] => [
  ...(id ? [orderKeys.detail(id), orderKeys.events(id)] : [['order'], ['order-events']]),
  orderKeys.lists, inventoryKeys.stock, inventoryKeys.allHolds, inventoryKeys.allMovements, catalogKeys.lists, catalogKeys.sellerProducts,
  auctionKeys.list, auctionKeys.rooms, auctionKeys.seller, operationsKeys.exceptions, operationsKeys.audit,
];
