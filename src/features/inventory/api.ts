import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { retryCommand } from '../../shared/api/pending';
import type { Movement, PickupAddress, PickupBody, Reservation, Stock } from './types';

export const inventoryKeys = {
  stock: ['stock'] as const,
  allMovements: ['movements'] as const,
  movements: (productId: string) => ['movements', productId] as const,
  allHolds: ['holds'] as const,
  holds: (productId: string) => ['holds', productId] as const,
  pickup: ['pickup'] as const,
};

export const stockQuery = () => queryOptions({ queryKey: inventoryKeys.stock, queryFn: () => api<Stock[]>('/seller/inventory'), refetchInterval: 20000 });

export const movementsQuery = (productId: string, refetchInterval?: number) => queryOptions({
  queryKey: inventoryKeys.movements(productId), queryFn: () => api<Movement[]>('/seller/products/' + productId + '/movements'), enabled: !!productId, refetchInterval,
});

export const holdsQuery = (productId: string, options: { refetchInterval?: number; staleTime?: number; enabled?: boolean } = {}) => queryOptions({
  queryKey: inventoryKeys.holds(productId), queryFn: () => api<Reservation[]>('/seller/products/' + productId + '/reservations'), enabled: options.enabled ?? !!productId,
  refetchInterval: options.refetchInterval, staleTime: options.staleTime,
});

export const pickupQuery = () => queryOptions({ queryKey: inventoryKeys.pickup, queryFn: () => api<PickupAddress[]>('/me/pickup-addresses') });

export const adjustStock = (productId: string, delta: number, reason: string) => retryCommand('/seller/products/' + productId + '/adjustments', { delta, reason });

export const savePickup = (body: Pick<PickupBody, 'label' | 'contactName' | 'contactPhone' | 'provinceCode' | 'wardCode' | 'streetLine'> & { active?: boolean }, id?: string) =>
  api<PickupAddress>(id ? '/me/pickup-addresses/' + id : '/me/pickup-addresses', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(60000) });

export const makeDefaultPickup = (id: string) => command('/me/pickup-addresses/' + id + '/default', undefined, 'PUT');

export const setPickupActive = (a: PickupAddress, active: boolean) =>
  command('/me/pickup-addresses/' + a.id, { label: a.label, contactName: a.contact_name, contactPhone: a.contact_phone, ...(a.province_code && a.ward_code && a.street_line ? { provinceCode: a.province_code, wardCode: a.ward_code, streetLine: a.street_line } : { address: a.address_line }), active }, 'PATCH');
