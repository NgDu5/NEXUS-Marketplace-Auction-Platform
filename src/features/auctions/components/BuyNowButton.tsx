import { auctionEffects, buyNow } from '../api';
import type { AuctionDetail } from '../types';
import { go } from '../../../shared/lib/navigation';
import { vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';

/** Buy-it-now: the lot ends at once at the seller's price. Offered only while the server says so (nobody has bid, or the bids are still under the reserve). */
export function BuyNowButton({ a }: { a: AuctionDetail }) {
  if (!a.buy_now_available || !a.buy_now_price) return null;
  return <div className="rounded-lg border border-tertiary/50 bg-tertiary/10 p-4 flex flex-col gap-2" data-testid="buy-now">
    <p className="font-label-md text-label-md text-on-surface">Mua ngay, không cần chờ đấu giá</p>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Phiên kết thúc ngay khi bạn mua. Giá chốt <span className="text-tertiary font-semibold tabular-nums">{vnd(a.buy_now_price)}</span> cộng cước vận chuyển. Đơn cần thanh toán đúng hạn như người thắng đấu giá.</p>
    <ActionButton icon="bolt" refresh={auctionEffects} successText={null} className="nx-btn h-11"
      confirm={'Mua ngay với giá ' + vnd(a.buy_now_price) + '? Lệnh mua không thể hủy.'}
      work={async () => { const r = await buyNow(a.id); go(r.order_id ? 'orders/' + r.order_id : 'auctions/' + a.id); }}>Mua ngay {vnd(a.buy_now_price)}</ActionButton>
  </div>;
}

export function ReserveChip({ a }: { a: AuctionDetail }) {
  if (a.reserve_status === 'NONE') return null;
  const met = a.reserve_status === 'MET';
  return <p className={'font-label-sm text-label-sm ' + (met ? 'text-tertiary' : 'text-on-surface-variant')} data-testid="reserve-chip">{met ? 'Đã đạt giá sàn của người bán.' : 'Giá sàn của người bán chưa đạt: phiên chỉ bán khi giá cao nhất đạt giá sàn.'}</p>;
}
