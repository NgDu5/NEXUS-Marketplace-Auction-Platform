import type { Auction, AuctionDetail, AuctionEvent, AuctionStatus, BidLine, EventPhase, EventQuota, SellerAuction } from './types';
import { big } from '../../shared/lib/format';

export const nextMinimum = (a: Pick<Auction, 'highest_amount' | 'bid_increment' | 'starting_price'>) => (a.highest_amount ? big(a.highest_amount) + big(a.bid_increment) : big(a.starting_price));

export const leadingAmount = (a: Pick<Auction, 'highest_amount' | 'starting_price'>) => a.highest_amount ?? a.starting_price;

export const isOpen = (a: Pick<Auction, 'status'>) => a.status === 'ACTIVE' || a.status === 'SCHEDULED';

export const spotlightAuction = (auctions: readonly Auction[]): Auction | undefined => auctions.filter(isOpen).sort((a, b) => a.ends_at.localeCompare(b.ends_at))[0];

export type DiscoveryTab = 'all' | 'live' | 'soon' | 'ended';

export function discovery(all: readonly Auction[], tab: DiscoveryTab) {
  const live = all.filter((a) => a.status === 'ACTIVE');
  const soon = all.filter((a) => a.status === 'SCHEDULED');
  const ended = all.filter((a) => !isOpen(a));
  const featured = [...live].sort((a, b) => a.ends_at.localeCompare(b.ends_at))[0] ?? soon[0];
  const grid = (tab === 'live' ? live : tab === 'soon' ? soon : tab === 'ended' ? ended : all).filter((a) => a !== featured);
  return { live, soon, ended, featured, grid };
}

export interface BidAccess { open: boolean; own: boolean; canBid: boolean }
export function bidAccess(a: Pick<AuctionDetail, 'status' | 'seller_id'>, me: { id: string } | undefined, can: (permission: string) => boolean): BidAccess {
  const own = me?.id === a.seller_id;
  return { open: isOpen(a), own, canBid: a.status === 'ACTIVE' && !!me && can('AUCTION.BID') && !own };
}

export const myBids = (bids: readonly BidLine[]) => bids.filter((b) => b.mine);
export const isLeading = (bids: readonly BidLine[]) => bids[0]?.mine === true;

export const phaseLabel = (phase: EventPhase) => phase === 'RUNNING' ? 'Đang diễn ra' : phase === 'UPCOMING' ? 'Sắp diễn ra' : 'Hết giờ cơ sở';
export const kindLabel = (kind: AuctionEvent['kind']) => kind === 'WEDNESDAY' ? 'Phiên thứ Tư' : kind === 'FRIDAY' ? 'Phiên thứ Sáu' : 'Phiên tùy chỉnh';

export const slotsLeft = (quota: readonly EventQuota[], eventId: string, limit = 3) => quota.find((q) => q.event_id === eventId)?.remaining ?? limit;

export const joinableEvents = (events: readonly AuctionEvent[]) => events.filter((e) => e.phase !== 'BASE_ENDED');

export const defaultEventId = (events: readonly AuctionEvent[], quota: readonly EventQuota[]) => joinableEvents(events).find((e) => slotsLeft(quota, e.id) > 0)?.id ?? '';

export const isPast = (iso: string | null | undefined) => !!iso && new Date(iso).getTime() <= Date.now();

export function sellerGroups(all: readonly SellerAuction[]) {
  const by = (st: readonly AuctionStatus[]) => all.filter((a) => st.includes(a.status));
  const ended = by(['WON', 'NO_BIDS', 'RESERVE_NOT_MET', 'PAYMENT_EXPIRED', 'CANCELLED']);
  return { live: by(['ACTIVE']), scheduled: by(['SCHEDULED']), drafts: by(['DRAFT']), ended, won: by(['WON']).length, noBids: by(['NO_BIDS', 'RESERVE_NOT_MET']).length };
}
