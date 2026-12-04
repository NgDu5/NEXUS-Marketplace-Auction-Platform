import { AuctionConsentGate } from '../../legal/AuctionConsentGate';
import { Participants } from './Participants';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { reputationQuery } from '../../reputation/api';
import { SuspensionNotice } from '../../reputation/components/SuspensionNotice';
import { activeSuspension } from '../../reputation/model';
import type { BidAccess } from '../model';
import type { AuctionDetail } from '../types';
import { AuctionWatch } from './AuctionWatch';
import { BidForm } from './BidForm';
import { BuyNowButton, ReserveChip } from './BuyNowButton';
import { nextMinimum } from '../model';
import { relativeTime, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function BidPanel({ a, id, lead, leading, access, initial }: { a: AuctionDetail; id: string; lead: string; leading: boolean; access: BidAccess; initial: string | undefined }) {
  const { me, can } = useSession();
  const { open, own, canBid } = access;
  const reputation = useQuery(reputationQuery(canBid && can('REPUTATION.VIEW')));
  const block = canBid ? activeSuspension(reputation.data) : null;
  const bids = a.bids;
  const statusCtaText = !open
    ? 'Phiên đã đóng'
    : own
      ? 'Đây là phiên của bạn'
      : a.status === 'SCHEDULED'
        ? 'Phiên chưa mở'
        : 'Không có quyền đặt giá';

  return (
    <section className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-3" data-testid="bid-panel">
      {/* Unified Top Price Header Card */}
      <div className="rounded-xl border border-white/10 bg-surface-container p-4 flex flex-col gap-2.5" data-testid="bid-price-header">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-label-sm text-label-sm uppercase text-on-surface-variant">
              {a.status === 'WON' ? 'Giá chốt' : a.highest_amount ? (open ? 'Giá cao nhất hiện tại' : 'Giá cao nhất đã đặt') : 'Giá khởi điểm'}
            </p>
            <p className="font-headline-md text-headline-md text-primary tabular-nums mt-0.5" data-testid="lead-price">
              {vnd(lead)}
            </p>
          </div>
          {can('AUCTION.BID') && <AuctionWatch id={id} canFollow={open && !own} compact />}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-label-sm text-label-sm text-outline">
          <div>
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
              'Chưa có lượt đặt giá'
            )}
          </div>
          <Participants a={a} compact />
        </div>

        {open && (
          <div className="border-t border-white/10 pt-2 flex flex-wrap items-center justify-between gap-2 font-label-sm text-label-sm">
            <span className="text-on-surface-variant">
              Tối thiểu tiếp theo: <strong className="text-primary tabular-nums" data-testid="min-price">{vnd(nextMinimum(a))}</strong>
            </span>
            <span className="text-outline tabular-nums">Bước giá: +{vnd(a.bid_increment)}</span>
          </div>
        )}

        <ReserveChip a={a} />
      </div>

      {/* Interactive Bidding / CTA Reflected Status */}
      {block ? (
        <SuspensionNotice s={block} serverTime={reputation.data?.server_time} />
      ) : canBid ? (
        <AuctionConsentGate active>
          <BuyNowButton a={a} />
          <BidForm key={id} auction={a} initial={initial} leading={leading && open} />
        </AuctionConsentGate>
      ) : !me && open && !own ? (
        <Link to={'login?next=' + encodeURIComponent('auctions/' + id)} className="nx-btn h-11 uppercase tracking-wider w-full">
          Đăng nhập để đặt giá
        </Link>
      ) : (
        <button type="button" disabled className="nx-btn h-11 w-full uppercase tracking-wider opacity-65 cursor-not-allowed" data-testid="bid-cta-disabled">
          {statusCtaText}
        </button>
      )}

      {/* Single-Line Compact Footer */}
      <p className="text-center font-label-sm text-label-sm text-outline tabular-nums" data-testid="bid-panel-footer">
        Phí vận chuyển: <span className="text-on-surface-variant">{vnd(a.shipping_fee_snapshot)}</span> · Thanh toán khi thắng phiên
      </p>
    </section>
  );
}
