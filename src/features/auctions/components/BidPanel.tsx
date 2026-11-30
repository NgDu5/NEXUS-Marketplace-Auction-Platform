import { AuctionConsentGate } from '../../legal/AuctionConsentGate';
import { Participants } from './Participants';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { reputationQuery } from '../../reputation/api';
import { SuspensionNotice } from '../../reputation/components/SuspensionNotice';
import { activeSuspension } from '../../reputation/model';
import type { BidAccess } from '../model';
import type { AuctionDetail } from '../types';
import { BidForm } from './BidForm';
import { BuyNowButton, ReserveChip } from './BuyNowButton';
import { nextMinimum } from '../model';
import { relativeTime, vnd } from '../../../shared/lib/format';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function BidPanel({ a, id, lead, leading, access, initial }: { a: AuctionDetail; id: string; lead: string; leading: boolean; access: BidAccess; initial: string | undefined }) {
  const { me, can } = useSession();
  const { open, own, canBid } = access;
  const reputation = useQuery(reputationQuery(canBid && can('REPUTATION.VIEW')));
  const block = canBid ? activeSuspension(reputation.data) : null;
  const bids = a.bids;
  return (
        <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4">
          <div className={open ? 'grid grid-cols-2 gap-3' : undefined}>
            <div className="rounded-lg bg-surface-container p-4">
              <p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{a.status === 'WON' ? 'Giá chốt' : a.highest_amount ? open ? 'Giá cao nhất hiện tại' : 'Giá cao nhất đã đặt' : 'Giá khởi điểm'}</p>
              <p className="font-headline-sm text-headline-sm text-primary tabular-nums mt-1" data-testid="lead-price">{vnd(lead)}</p>
              <div className="font-label-sm text-label-sm text-outline mt-1">
                {bids[0] ? (
                  bids[0].mine ? (
                    <span className="inline-flex items-center gap-1 text-primary font-semibold">
                      <Icon name="workspace_premium" className="text-[14px]" />
                      {a.status === 'WON' ? 'Bạn thắng phiên' : open ? 'Bạn đang dẫn đầu' : 'Lượt đặt giá của bạn'} · {relativeTime(bids[0].accepted_at, a.server_time)}
                    </span>
                  ) : (
                    <span>Bởi {bids[0].bidder_label} · {relativeTime(bids[0].accepted_at, a.server_time)}</span>
                  )
                ) : (
                  'Chưa có lượt'
                )}
              </div>
              <div className="mt-2"><Participants a={a} compact /></div>
            </div>
            {open && <div className="rounded-lg bg-primary/10 border border-primary/30 p-4">
              <p className="font-label-sm text-label-sm uppercase text-primary">Giá đặt tối thiểu tiếp theo</p>
              <p className="font-headline-sm text-headline-sm text-primary tabular-nums mt-1" data-testid="min-price">{vnd(nextMinimum(a))}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">Bước giá: +{vnd(a.bid_increment)}</p>
            </div>}
          </div>
          <ReserveChip a={a} />
          {leading && open && <Notice tone="ok">Bạn đang dẫn đầu phiên: chưa thể đặt giá tiếp cho đến khi có người khác trả cao hơn.</Notice>}
          {block ? <SuspensionNotice s={block} serverTime={reputation.data?.server_time} />
            : canBid ? <AuctionConsentGate active><BuyNowButton a={a} /><BidForm key={id} auction={a} initial={initial} /></AuctionConsentGate>
            : !open ? <Notice tone="info">Phiên đã đóng, không nhận thêm lượt đặt giá.</Notice>
            : !me ? <Link to={'login?next=' + encodeURIComponent('auctions/' + id)} className="nx-btn h-12">Đăng nhập để đặt giá</Link>
            : own ? <Notice tone="info">Đây là phiên của bạn — người bán không được đặt giá hàng của mình.</Notice>
            : a.status === 'SCHEDULED' ? <Notice tone="info">Phiên chưa mở. Đặt giá được mở khi đến giờ bắt đầu.</Notice>
            : <Notice tone="info">Tài khoản không có quyền đặt giá.</Notice>}
          <dl className="rounded-lg bg-surface-container-lowest p-4 grid grid-cols-2 gap-2 font-body-sm text-body-sm"><dt className="text-on-surface-variant">Phí vận chuyển</dt><dd className="text-right tabular-nums">{vnd(a.shipping_fee_snapshot)}</dd><dt className="text-on-surface-variant">Hạn thanh toán</dt><dd className="text-right">Hiện trên đơn của người thắng</dd></dl>
        </section>
  );
}
