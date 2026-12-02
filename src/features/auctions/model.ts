import type { Auction, AuctionDetail, AuctionEvent, AuctionStatus, BidLine, EventPhase, EventQuota, SellerAuction } from './types';
import { big } from '../../shared/lib/format';

export const nextMinimum = (a: Pick<Auction, 'highest_amount' | 'bid_increment' | 'starting_price'>) => (a.highest_amount ? big(a.highest_amount) + big(a.bid_increment) : big(a.starting_price));

export const leadingAmount = (a: Pick<Auction, 'highest_amount' | 'starting_price'>) => a.highest_amount ?? a.starting_price;

export const isOpen = (a: Pick<Auction, 'status'>) => a.status === 'ACTIVE' || a.status === 'SCHEDULED';

export const spotlightAuction = (auctions: readonly Auction[]): Auction | undefined => auctions.filter(isOpen).sort((a, b) => a.ends_at.localeCompare(b.ends_at))[0];

/** Other currently ACTIVE auctions excluding `excludeId`, ordered soonest to close first. */
export const otherLiveAuctions = (
  auctions: readonly Auction[],
  excludeId: string,
  limit = 6,
): Auction[] =>
  auctions
    .filter((a) => a.status === 'ACTIVE' && a.id !== excludeId)
    .sort((a, b) => a.ends_at.localeCompare(b.ends_at))
    .slice(0, limit);

/** Top N LIVE (`ACTIVE`) auctions sorted by `bid_count` descending, tie-broken by soonest end. */
export const topLiveAuctions = (auctions: readonly Auction[], limit = 3): Auction[] =>
  auctions
    .filter((a) => a.status === 'ACTIVE')
    .sort((a, b) => Number(BigInt(b.bid_count) - BigInt(a.bid_count)) || a.ends_at.localeCompare(b.ends_at))
    .slice(0, limit);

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

const VN = 'Asia/Ho_Chi_Minh';
/** The calendar day of an instant in Vietnam, as yyyy-MM-dd. */
export const vnDay = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: VN });
export const vnWeekday = (iso: string) => new Date(iso).toLocaleDateString('vi-VN', { weekday: 'long', timeZone: VN });
/** "Thứ Tư, 02/12/2026" */
export const dayLabel = (iso: string) => `${vnWeekday(iso)}, ${new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: VN })}`;

/** Name of an event; one the admin moved to another day is named by the weekday it now falls on, not by the weekday it was planned for. */
export const eventLabel = (e: Pick<AuctionEvent, 'kind' | 'starts_at' | 'moved_from'>) => {
  if (!e.moved_from) return kindLabel(e.kind);
  const day = vnWeekday(e.starts_at);
  return 'Phiên ' + day.charAt(0).toLowerCase() + day.slice(1);
};

/** The months the admin can open: this month and the six after it. */
export function monthOptions(from: Date, count = 7) {
  const out: { value: string; year: number; month: number; label: string }[] = [];
  const [y, m] = from.toLocaleDateString('en-CA', { timeZone: VN }).split('-').map(Number);
  for (let i = 0; i < count; i++) {
    const index = (m - 1) + i, year = y + Math.floor(index / 12), month = (index % 12) + 1;
    out.push({ value: `${year}-${String(month).padStart(2, '0')}`, year, month, label: `Tháng ${month}/${year}` });
  }
  return out;
}

/** Day events (Wednesday and Friday sessions) grouped by the month they fall in, earliest first. */
export function eventsByMonth(events: readonly AuctionEvent[]) {
  const groups = new Map<string, AuctionEvent[]>();
  for (const e of [...events].filter((x) => x.kind !== 'DEMO').sort((a, b) => a.starts_at.localeCompare(b.starts_at))) {
    const key = vnDay(e.starts_at).slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return [...groups.entries()].map(([month, list]) => ({ month, label: `Tháng ${Number(month.slice(5))}/${month.slice(0, 4)}`, events: list }));
}

export const canMoveEvent = (e: Pick<AuctionEvent, 'kind' | 'phase'>) => e.kind !== 'DEMO' && e.phase === 'UPCOMING';

export const slotsLeft = (quota: readonly EventQuota[], eventId: string, limit = 3) => quota.find((q) => q.event_id === eventId)?.remaining ?? limit;

export const joinableEvents = (events: readonly AuctionEvent[]) => events.filter((e) => e.phase !== 'BASE_ENDED');

export const defaultEventId = (events: readonly AuctionEvent[], quota: readonly EventQuota[]) => joinableEvents(events).find((e) => slotsLeft(quota, e.id) > 0)?.id ?? '';

export const isPast = (iso: string | null | undefined) => !!iso && new Date(iso).getTime() <= Date.now();

export function sellerGroups(all: readonly SellerAuction[]) {
  const by = (st: readonly AuctionStatus[]) => all.filter((a) => st.includes(a.status));
  const ended = by(['WON', 'NO_BIDS', 'RESERVE_NOT_MET', 'PAYMENT_EXPIRED', 'CANCELLED']);
  return { live: by(['ACTIVE']), scheduled: by(['SCHEDULED']), drafts: by(['DRAFT']), ended, won: by(['WON']).length, noBids: by(['NO_BIDS', 'RESERVE_NOT_MET']).length };
}

const moment = (iso: string) => new Date(iso).toLocaleString('vi-VN', { timeZone: VN, hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
/** When an event runs, in words: a common event is a whole day (midnight to midnight, Vietnam time), any other shows its hours. */
export const eventWindow = (e: Pick<AuctionEvent, 'starts_at' | 'base_ends_at'>) => {
  const midnight = new Date(e.starts_at).toLocaleTimeString('vi-VN', { timeZone: VN, hour: '2-digit', minute: '2-digit', hour12: false }) === '00:00';
  return midnight && Date.parse(e.base_ends_at) - Date.parse(e.starts_at) === 86400000
    ? 'Cả ngày ' + new Date(e.starts_at).toLocaleDateString('vi-VN', { timeZone: VN, day: '2-digit', month: '2-digit', year: 'numeric' })
    : moment(e.starts_at) + ' đến ' + moment(e.base_ends_at);
};
