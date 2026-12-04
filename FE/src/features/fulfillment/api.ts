import { command } from '../../shared/api/client';
import type { DeliveryStatus } from '../orders/types';

export const prepareOrder = (orderId: string) => command('/seller/orders/' + orderId + '/prepare');

export type LabelScope = 'seller' | 'operations';
export type LabelOutcome = 'UNKNOWN' | 'FAILED';

/** `after` is the version of a refused (or unanswered) shipment: it names the new attempt, so a double click or a lost reply never makes a third one. */
export const createLabel = (orderId: string, scope: LabelScope = 'seller', after?: number) =>
  command((scope === 'seller' ? '/seller/orders/' : '/operations/orders/') + orderId + '/shipment', undefined, 'POST', 'shipment:' + orderId + (after === undefined ? '' : ':v' + after));

export const createLabelWithOutcome = (orderId: string, outcome: LabelOutcome) =>
  command('/operations/orders/' + orderId + '/shipment', { outcome }, 'POST', 'shipment:' + orderId + ':' + outcome.toLowerCase());

export const reconcileLabel = (shipmentId: string, outcome: 'SUCCEEDED' | 'FAILED') =>
  command('/operations/shipments/' + shipmentId + '/reconcile', { outcome }, 'POST', 'label-query:' + shipmentId + ':' + (outcome === 'SUCCEEDED' ? 'ok' : 'failed'));

export const carrierEvent = (shipmentId: string, status: DeliveryStatus) =>
  command('/demo/shipments/' + shipmentId + '/events', { status }, 'POST', 'evt-' + shipmentId + '-' + status);
