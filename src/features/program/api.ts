import { queryOptions } from '@tanstack/react-query';
import { api, command, upload } from '../../shared/api/client';
import { retryCommand } from '../../shared/api/pending';
import { fundsKeys } from '../funds/api';
import type { EvidenceRow, HoldRow, HoldTarget, PackageBought, ProgramOverview, SellerRow } from './types';

export const programKeys = {
  mine: ['program', 'mine'] as const,
  queue: (status: string) => ['program', 'queue', status] as const,
  holds: (state: string) => ['program', 'holds', state] as const,
  myHolds: ['program', 'my-holds'] as const,
  evidence: (order: string) => ['program', 'evidence', order] as const,
  all: ['program'] as const,
};

export const programQuery = (enabled = true) => queryOptions({ queryKey: programKeys.mine, queryFn: () => api<ProgramOverview>('/seller/program'), enabled });
export const buyPackage = (code: 'VIP' | 'PRO') => retryCommand<PackageBought>('/seller/program/packages', { code });
/** Pays the package at the gateway instead of from the balance; the browser goes on to the returned address. */
export const payPackageWithVnpay = (code: 'VIP' | 'PRO') => command<{ id: string; status: string; payment_url: string }>('/seller/program/packages/vnpay', { code }, 'POST', 'package-vnpay:' + crypto.randomUUID());
export const generateDescriptionDraft = (body: { categoryId: string; title: string; condition?: string; attributes: Record<string, string> }) =>
  command<{ description: string }>('/seller/program/description-draft', body);
export const programEffects = [programKeys.all, fundsKeys.funds];

export const sellerQueueQuery = (status: string) => queryOptions({ queryKey: programKeys.queue(status), queryFn: () => api<SellerRow[]>('/operations/sellers?status=' + status + '&size=100') });
export interface ReviewBody { decision: 'APPROVE' | 'REJECT' | 'REVOKE'; note?: string; enhanced?: boolean; levelOverride?: string }
export const reviewSeller = (id: string, body: ReviewBody) => command<ProgramOverview>('/operations/sellers/' + id + '/verification', body);

export const holdsQuery = (state: 'OPEN' | 'CLOSED') => queryOptions({ queryKey: programKeys.holds(state), queryFn: () => api<HoldRow[]>('/operations/payout-holds?state=' + state + '&size=100') });
export const myHoldsQuery = (enabled = true) => queryOptions({ queryKey: programKeys.myHolds, queryFn: () => api<HoldRow[]>('/seller/payout-holds'), enabled });
export const releaseHold = (id: string, note: string) => command<HoldRow>('/operations/payout-holds/' + id + '/release', { note });
export const holdTargetQuery = (code: string) => queryOptions({ queryKey: ['hold-target', code.toUpperCase()], enabled: code !== '', retry: false, queryFn: () => api<HoldTarget>('/operations/payout-holds/order?number=' + encodeURIComponent(code)) });
export const holdOrderPayout = (orderId: string, reason: string) => command<HoldRow>('/operations/orders/' + orderId + '/payout-hold', { reason });

export const evidenceQuery = (order: string) => queryOptions({ queryKey: programKeys.evidence(order), queryFn: () => api<EvidenceRow[]>('/orders/' + order + '/evidence') });
export const addEvidence = (order: string, kind: 'PACKING' | 'UNBOXING', file: File, note?: string) =>
  upload<{ id: string }>('/orders/' + order + '/evidence/photos?kind=' + kind + (note ? '&note=' + encodeURIComponent(note) : ''), file);
