import type { SellerAuction } from '../types';
import { vnd } from '../../../shared/lib/format';

/** The seller's own view of what makes a lot special: the secret reserve, the buy-it-now price and the automatic relists left. */
export function LotTerms({ a }: { a: Pick<SellerAuction, 'reserve_price' | 'buy_now_price' | 'auto_relist_remaining' | 'relist_count'> }) {
  const chips = [
    a.reserve_price ? 'Giá sàn (kín) ' + vnd(a.reserve_price) : null,
    a.buy_now_price ? 'Mua ngay ' + vnd(a.buy_now_price) : null,
    a.auto_relist_remaining > 0 ? 'Tự đăng lại còn ' + a.auto_relist_remaining + ' lần' : null,
    a.relist_count > 0 ? 'Lần đăng lại thứ ' + a.relist_count : null,
  ].filter((c): c is string => !!c);
  if (!chips.length) return null;
  return <p className="flex flex-wrap gap-2" data-testid="lot-terms">{chips.map((c) => <span key={c} className="nx-chip bg-surface-container-highest text-on-surface-variant">{c}</span>)}</p>;
}
