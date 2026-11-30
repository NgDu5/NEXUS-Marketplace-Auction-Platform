import type { Auction } from '../types';
import { Icon } from '../../../shared/ui/Icon';

/**
 * How many different people have bid on a lot, and how many bids that makes. Only counts, never who: a lot with no bids says so instead of showing zeros.
 * `compact` is for small cards.
 */
export function Participants({ a, compact = false }: { a: Pick<Auction, 'bidder_count' | 'bid_count'>; compact?: boolean }) {
  const people = Number(a.bidder_count ?? 0);
  const bids = Number(a.bid_count ?? 0);
  return <p data-testid="participants" className={`inline-flex items-center gap-1.5 ${compact ? 'font-label-sm text-label-sm' : 'font-label-md text-label-md'} text-on-surface-variant`}>
    <Icon name="groups" className={compact ? 'text-[16px]' : 'text-[18px]'} />
    {people > 0 ? <span><strong className="text-on-surface tabular-nums">{people}</strong> người tham gia · <span className="tabular-nums">{bids}</span> lượt đặt giá</span> : <span>Chưa có người tham gia</span>}
  </p>;
}
