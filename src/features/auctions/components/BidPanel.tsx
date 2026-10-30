import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { reputationQuery } from '../../reputation/api';
import { SuspensionNotice } from '../../reputation/components/SuspensionNotice';
import { activeSuspension } from '../../reputation/model';
import type { BidAccess } from '../model';
import type { AuctionDetail } from '../types';
import { BidForm } from './BidForm';
import { nextMinimum } from '../model';
import { vnd } from '../../../shared/lib/format';
import { Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function BidPanel({ a, id, lead, leading, access, initial }: { a: AuctionDetail; id: string; lead: string; leading: boolean; access: BidAccess; initial: string | undefined }) {
  const { me, can } = useSession();
  const { open, own, canBid } = access;
  const reputation = useQuery(reputationQuery(canBid && can('REPUTATION.VIEW')));
  const block = canBid ? activeSuspension(reputation.data) : null;
  const bids = a.bids;
  return (
        <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{a.highest_amount ? 'Giá cao nhất hiện tại' : 'Giá khởi điểm'}</p><p className="font-headline-sm text-headline-sm text-on-surface tabular-nums mt-1" data-testid="lead-price">{vnd(lead)}</p><p className="font-label-sm text-label-sm text-outline">{bids[0] ? (bids[0].mine ? 'Bởi bạn' : 'Bởi ' + bids[0].bidder_label) : 'Chưa có lượt'}</p></div><div className="rounded-lg bg-primary/10 border border-primary/30 p-4"><p className="font-label-sm text-label-sm uppercase text-primary">Giá đặt tối thiểu tiếp theo</p><p className="font-headline-sm text-headline-sm text-primary tabular-nums mt-1" data-testid="min-price">{vnd(nextMinimum(a))}</p><p className="font-label-sm text-label-sm text-on-surface-variant">Bước giá: +{vnd(a.bid_increment)}</p></div></div>
          {leading && open && <Notice tone="ok">Bạn đang dẫn đầu phiên.</Notice>}
          {block ? <SuspensionNotice s={block} serverTime={reputation.data?.server_time} />
            : canBid ? <BidForm key={id} auction={a} initial={initial} />
            : !me ? <Link to={'login?next=' + encodeURIComponent('auctions/' + id)} className="nx-btn h-12">Đăng nhập để đặt giá</Link>
            : own ? <Notice tone="info">Đây là phiên của bạn — người bán không được đặt giá hàng của mình.</Notice>
            : a.status === 'SCHEDULED' ? <Notice tone="info">Phiên chưa mở. Đặt giá được mở khi đến giờ bắt đầu.</Notice>
            : !can('AUCTION.BID') ? <Notice tone="info">Tài khoản không có quyền đặt giá.</Notice>
            : <Notice tone="info">Phiên đã đóng — không nhận thêm lượt đặt giá.</Notice>}
          <dl className="rounded-lg bg-surface-container-lowest p-4 grid grid-cols-2 gap-2 font-body-sm text-body-sm"><dt className="text-on-surface-variant">Cước vận chuyển khóa</dt><dd className="text-right tabular-nums">{vnd(a.shipping_fee_snapshot)}</dd><dt className="text-on-surface-variant">Hạn thanh toán người thắng</dt><dd className="text-right">Tính từ lúc có kết quả (hiển thị trên đơn thắng)</dd></dl>
        </section>
  );
}
