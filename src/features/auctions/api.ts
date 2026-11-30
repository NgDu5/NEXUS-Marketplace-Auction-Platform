import { queryOptions, type QueryKey } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { liveAware } from '../../shared/live/live';
import { retryCommand } from '../../shared/api/pending';
import { catalogKeys } from '../catalog/api';
import { inventoryKeys } from '../inventory/api';
import { orderKeys } from '../orders/api';
import { auctionKeys } from './keys';
import type { Auction, AuctionCandidate, AuctionDetail, AuctionEditBody, AuctionEvent, AuctionMonthResult, BidAccepted, EventQuota, SellerAuction } from './types';

export { auctionKeys };

export const AUCTION_PURPOSE = 'auction-create';
export const AUCTION_CREATE_URL = '/seller/auctions';

export const auctionsQuery = (refetchInterval?: number | (() => number)) => queryOptions({ queryKey: auctionKeys.list, queryFn: () => api<Auction[]>('/auctions'), refetchInterval });

export const auctionQuery = (id: string) => queryOptions({ queryKey: auctionKeys.detail(id), queryFn: () => api<AuctionDetail>('/auctions/' + id), refetchInterval: liveAware(30000, 4000) });

export const sellerAuctionsQuery = (options: { refetchInterval?: number | (() => number); enabled?: boolean } = {}) => queryOptions({
  queryKey: auctionKeys.seller, queryFn: () => api<SellerAuction[]>('/seller/auctions'), refetchInterval: options.refetchInterval, enabled: options.enabled,
});

export const auctionCandidatesQuery = (enabled = true) => queryOptions({ queryKey: auctionKeys.candidates, queryFn: () => api<AuctionCandidate[]>('/seller/auction-candidates'), enabled });

export const auctionEventsQuery = (refetchInterval?: number | (() => number)) => queryOptions({ queryKey: auctionKeys.events, queryFn: () => api<AuctionEvent[]>('/auction-events'), refetchInterval, staleTime: 0 });

export const createAuctionEvent = (durationMinutes: number, startsInSeconds: number) => command<AuctionEvent>('/operations/auction-events/demo', { durationMinutes, startsInSeconds });

export const openAuctionMonth = (year: number, month: number) => command<AuctionMonthResult>('/operations/auction-events/month', { year, month });

export const moveAuctionEvent = (id: string, date: string, reason: string) => command<AuctionEvent>('/operations/auction-events/' + id + '/move', { date, reason });

export const sellerQuotaQuery = (enabled = true) => queryOptions({ queryKey: auctionKeys.quota, queryFn: () => api<EventQuota[]>('/seller/auction-quota'), enabled, staleTime: 0 });

export const placeBid = (auctionId: string, amount: bigint) => retryCommand<BidAccepted>('/auctions/' + auctionId + '/bids', { amount: amount.toString() });

/** Buy-it-now: settles the lot at the buy-it-now price and returns it with its winner order. */
export const buyNow = (id: string) => retryCommand<SellerAuction>('/auctions/' + id + '/buy-now', {});

export const scheduleAuction = (id: string) => command<SellerAuction>('/seller/auctions/' + id + '/schedule');

export const updateAuctionDraft = (id: string, body: AuctionEditBody) => command<SellerAuction>('/seller/auctions/' + id, body, 'PATCH');

export const auctionEffects: QueryKey[] = [
  auctionKeys.events, auctionKeys.quota, auctionKeys.list, auctionKeys.rooms, auctionKeys.seller, auctionKeys.candidates, inventoryKeys.stock, inventoryKeys.allHolds, inventoryKeys.allMovements, catalogKeys.lists, catalogKeys.sellerProducts, orderKeys.lists,
];
