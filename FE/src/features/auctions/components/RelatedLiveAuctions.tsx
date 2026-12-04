import type { Auction } from '../types';
import { leadingAmount } from '../model';
import { vnd } from '../../../shared/lib/format';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

/**
 * Displays other currently active auctions underneath the Auction Detail view
 * to fill vertical whitespace cleanly and guide buyers toward live bidding rooms.
 */
export function RelatedLiveAuctions({
  items,
  pending = false,
  serverTime,
}: {
  items: readonly Auction[];
  pending?: boolean;
  serverTime?: unknown;
}) {
  return (
    <section
      className="mt-2 pt-7 border-t border-white/10 flex flex-col gap-5"
      aria-labelledby="related-live-auctions-title"
      data-testid="related-live-auctions"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="related-live-auctions-title" className="nx-page-title">
          Có thể bạn sẽ quan tâm...
        </h2>
        <Link
          to="auctions"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#c3a47b]/30 px-4 py-1.5 font-label-md text-label-md text-[#dbc39c] hover:bg-[#c3a47b]/10 hover:text-[#EFE0C3] transition-colors shrink-0"
        >
          Xem tất cả phiên
          <Icon name="arrow_forward" className="text-[16px]" />
        </Link>
      </div>

      {pending ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/10 bg-[rgba(15,20,16,0.56)] overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-white/[0.04]" />
              <div className="p-4 flex flex-col gap-2.5">
                <div className="h-3.5 w-1/3 rounded bg-white/10" />
                <div className="h-5 w-3/4 rounded bg-white/10" />
                <div className="mt-2 pt-2.5 border-t border-white/10 flex justify-between">
                  <div className="h-3.5 w-1/4 rounded bg-white/10" />
                  <div className="h-5 w-1/3 rounded bg-[#c3a47b]/20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((lot) => (
            <Link
              key={lot.id}
              to={'auctions/' + lot.id}
              className="rounded-xl border border-white/10 bg-[linear-gradient(170deg,rgba(24,30,22,0.88),rgba(15,20,16,0.94))] hover:border-[#c3a47b]/45 transition-all group flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-black/40">
                <ProductImage
                  src={lot.image_ref_snapshot}
                  alt={lot.product_title_snapshot}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(10,14,11,0.82)_100%)]"
                  aria-hidden="true"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[rgba(15,20,16,0.78)] px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                  Đang diễn ra
                </span>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#c3a47b]/25 bg-[rgba(15,20,16,0.82)] px-2.5 py-0.5 font-label-sm text-label-sm tabular-nums text-[#f0e4cc] backdrop-blur-md">
                  <Icon name="timer" className="text-[13px] text-[#c3a47b]" />
                  <Countdown deadline={lot.ends_at} serverTime={serverTime} />
                </span>
              </div>

              <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="flex items-center justify-between gap-2 font-label-sm text-label-sm text-on-surface-variant">
                  <span className="truncate">Người bán: {lot.seller_name}</span>
                  <span className="shrink-0 inline-flex items-center gap-1 text-[#c3a47b]/90">
                    <Icon name="gavel" className="text-[13px]" />
                    <span className="tabular-nums">{lot.bid_count}</span> lượt
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-[#f4f5f1] line-clamp-1 group-hover:text-[#D4B483] transition-colors">
                  {lot.product_title_snapshot}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                  {lot.product_description_snapshot}
                </p>
                <div className="mt-auto pt-2.5 border-t border-white/10 flex items-baseline justify-between gap-2">
                  <span className="font-label-sm text-label-sm uppercase text-outline">
                    {lot.highest_amount ? 'Giá cao nhất' : 'Giá khởi điểm'}
                  </span>
                  <span className="font-headline-sm text-headline-sm text-[#D4B483] tabular-nums">
                    {vnd(leadingAmount(lot))}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#c3a47b]/20 bg-[rgba(15,20,16,0.52)] px-5 py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-body-md text-body-md text-on-surface-variant">
            Hiện chưa có phiên đấu giá nào khác đang diễn ra.
          </p>
          <Link
            to="auctions"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c3a47b]/30 px-4 py-1.5 font-label-md text-label-md text-[#dbc39c] hover:bg-[#c3a47b]/10 transition-colors"
          >
            Khám phá lịch đấu giá
            <Icon name="arrow_forward" className="text-[16px]" />
          </Link>
        </div>
      )}
    </section>
  );
}
