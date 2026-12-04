import { useState } from 'react';
import type { WatchlistLotItem } from '../model';
import { leadingAmount, nextMinimum } from '../../auctions/model';
import { go } from '../../../shared/lib/navigation';
import { vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { TruncatedText } from '../../../shared/ui/TruncatedText';
import { LivePrice } from '../../catalog/components/home/LivePrice';
import { BentoCard } from './BentoCard';
import { ArcGaugeCountdown } from './BentoCharts';

const STATUS_BADGE: Record<WatchlistLotItem['leadState'], { label: string; cls: string; dot: string }> = {
  LEADING: {
    label: 'Đang dẫn đầu',
    cls: 'border-[#7DA88F]/45 bg-[#7DA88F]/15 text-[#A7D3B8]',
    dot: 'bg-[#7DA88F]',
  },
  OUTBID: {
    label: 'Bị vượt giá',
    cls: 'border-[#E0644F]/50 bg-[#E0644F]/16 text-[#F7BDB2]',
    dot: 'bg-[#E0644F] nx-live-dot',
  },
  OPEN: {
    label: 'Đang diễn ra',
    cls: 'border-[#D4B483]/45 bg-[#D4B483]/15 text-[#DBC39C]',
    dot: 'bg-[#D4B483] nx-live-dot',
  },
  SCHEDULED: {
    label: 'Sắp mở phiên',
    cls: 'border-white/20 bg-white/[0.06] text-white/75',
    dot: 'bg-white/50',
  },
};

export function WatchlistSpotlight({ items }: { items: readonly WatchlistLotItem[] }) {
  const [selectedId, setSelectedId] = useState<string>('');
  const activeItem = items.find((i) => i.auction.id === selectedId) ?? items[0];

  const subtitleText = activeItem
    ? `Mã phiên ${activeItem.auction.sku_snapshot} • ${activeItem.watched ? 'Đang theo dõi' : 'Phiên mở nổi bật'}`
    : '';
  const minBidText = activeItem ? `Mức đặt tối thiểu: ${vnd(nextMinimum(activeItem.auction))}` : '';

  return (
    <BentoCard ariaLabel="Tâm điểm sắp chốt" testId="bento-watchlist" to="auction-watch" className="h-full p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <TruncatedText
            as="p"
            text="Phiên đang theo dõi"
            className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B483]"
          />
          <h2 className="mt-0.5 min-w-0 font-serif text-[22px] leading-snug text-[#F4F5F1]">
            <TruncatedText text="Tâm điểm sắp chốt" />
          </h2>
        </div>
        <Link
          to="auction-watch"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
        >
          Danh sách
          <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>

      {!activeItem ? (
        <div className="my-auto flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483]">
            <Icon name="bookmarks" className="text-[22px]" />
          </div>
          <p className="font-serif text-[18px] text-[#F4F5F1]">Chưa có phiên đang theo dõi</p>
          <p className="mt-1.5 max-w-[24ch] text-[12px] leading-relaxed text-white/50">
            Theo dõi các phiên đang mở để theo dõi đếm ngược và mức giá ngay tại đây.
          </p>
          <Link
            to="auctions"
            onClick={(e) => e.stopPropagation()}
            className="sylva-btn-liquid mt-5 !h-10 !px-5 !text-[11px]"
          >
            Khám phá đấu giá
          </Link>
        </div>
      ) : (
        <div className="mt-4 flex min-w-0 flex-1 flex-col justify-between gap-4">
          {/* Top circular thumbnail strip */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Chọn phiên theo dõi">
            {items.map((item) => {
              const selected = item.auction.id === activeItem.auction.id;
              return (
                <button
                  key={item.auction.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={item.auction.product_title_snapshot}
                  title={item.auction.product_title_snapshot}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.auction.id);
                  }}
                  className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full border transition-all duration-200 ${
                    selected
                      ? 'scale-105 border-[#D4B483] ring-2 ring-[#D4B483]/45 shadow-[0_0_14px_rgba(212,180,131,0.35)]'
                      : 'border-white/15 opacity-60 hover:border-[#D4B483]/50 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={item.auction.image_ref_snapshot}
                    alt={item.auction.product_title_snapshot}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>

          {/* Animated lot content (cross-fade + price number ticker) */}
          <div key={activeItem.auction.id} className="nx-watchlist-fade flex w-full min-w-0 flex-1 flex-col items-center justify-between gap-4 text-center">
            <ArcGaugeCountdown
              startsAt={activeItem.auction.starts_at}
              endsAt={activeItem.auction.ends_at}
              serverTime={activeItem.detail?.server_time}
              isScheduled={activeItem.auction.status === 'SCHEDULED'}
            />

            <div className="flex w-full min-w-0 flex-col items-center gap-2">
              <span
                className={`inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold tracking-wide ${
                  STATUS_BADGE[activeItem.leadState].cls
                }`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_BADGE[activeItem.leadState].dot}`} />
                <TruncatedText text={STATUS_BADGE[activeItem.leadState].label} />
              </span>

              <Link
                to={'auctions/' + activeItem.auction.id}
                onClick={(e) => e.stopPropagation()}
                className="block w-full min-w-0 max-w-full font-serif text-[20px] leading-snug text-[#F4F5F1] transition-colors hover:text-[#D4B483]"
              >
                <TruncatedText text={activeItem.auction.product_title_snapshot} />
              </Link>

              <TruncatedText
                as="p"
                text={subtitleText}
                className="w-full text-[11px] uppercase tracking-[0.14em] text-white/45"
              />
            </div>

            <div className="w-full min-w-0 rounded-2xl border border-[#D4B483]/18 bg-[#0B0F0D]/55 p-4">
              <LivePrice
                amount={leadingAmount(activeItem.auction)}
                label={activeItem.auction.highest_amount ? 'Giá hiện tại' : 'Giá khởi điểm'}
                className="items-center"
              />
              {activeItem.auction.status === 'ACTIVE' && (
                <TruncatedText as="p" text={minBidText} className="mt-2 text-[11px] text-white/50">
                  Mức đặt tối thiểu: <span className="tabular-nums text-[#D4B483]">{vnd(nextMinimum(activeItem.auction))}</span>
                </TruncatedText>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(
                    'auctions/' +
                      activeItem.auction.id +
                      (activeItem.auction.status === 'ACTIVE' ? '?amount=' + nextMinimum(activeItem.auction).toString() : ''),
                  );
                }}
                className="sylva-btn-liquid group/cta mt-3.5 !h-11 w-full !px-4 !text-[12px]"
              >
                <TruncatedText
                  text={activeItem.auction.status === 'ACTIVE' ? 'Đặt giá ngay' : 'Xem phiên đấu giá'}
                  className="min-w-0"
                />
                <Icon name="arrow_forward" className="shrink-0 text-[16px] transition-transform duration-300 group-hover/cta:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </BentoCard>
  );
}
