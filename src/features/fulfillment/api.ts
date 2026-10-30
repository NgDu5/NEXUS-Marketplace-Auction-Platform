import { command } from '../../shared/api/client';
import type { DeliveryStatus } from '../orders/types';

export const prepareOrder = (orderId: string) => command('/seller/orders/' + orderId + '/prepare');

export type LabelScope = 'seller' | 'operations';
export type LabelOutcome = 'UNKNOWN' | 'FAILED';

export const createLabel = (orderId: string, scope: LabelScope = 'seller') =>
  command((scope === 'seller' ? '/seller/orders/' : '/operations/orders/') + orderId + '/shipment', undefined, 'POST', 'shipment:' + orderId);

export const createLabelWithOutcome = (orderId: string, outcome: LabelOutcome) =>
  command('/operations/orders/' + orderId + '/shipment', { outcome }, 'POST', 'shipment:' + orderId + ':' + outcome.toLowerCase());

export const reconcileLabel = (shipmentId: string, outcome: 'SUCCEEDED' | 'FAILED') =>
  command('/operations/shipments/' + shipmentId + '/reconcile', { outcome }, 'POST', 'label-query:' + shipmentId + ':' + (outcome === 'SUCCEEDED' ? 'ok' : 'failed'));

export const carrierEvent = (shipmentId: string, status: DeliveryStatus) =>
  command('/demo/shipments/' + shipmentId + '/events', { status }, 'POST', 'evt-' + shipmentId + '-' + status);
