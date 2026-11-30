import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Auction } from '../../../auctions/types';
import { auctionQuery } from '../../../auctions/api';
import { auctionKeys } from '../../../auctions/keys';
import { leadingAmount, nextMinimum } from '../../../auctions/model';
import { useLiveInvalidate } from '../../../../shared/live/live';
import { relativeTime, vnd } from '../../../../shared/lib/format';
import { go } from '../../../../shared/lib/navigation';
import { Icon } from '../../../../shared/ui/Icon';
import { MechanicalCountdown } from '../../../../shared/ui/MechanicalCountdown';
import { ProductImage } from '../../../../shared/ui/ProductImage';
import { LivePrice } from './LivePrice';
import { NextSessionPanel } from './NextSessionPanel';

const ACTIVE_STATUSES = ['ACTIVE', 'SCHEDULED'];
const AUTOPLAY_MS = 10_000;

const bidderTag = (label: string) => {
  const match = /([0-9a-f]{6})\s*$/i.exec(label);
  return match ? '#' + match[1] : label;
};

/**
 * Hero Showcase Carousel: displays up to the top 3 LIVE auctions ordered by bid_count descending.
 * Auto-advances every 10 seconds with a 2px champagne-gold bottom progress bar, pauses on hover,
 * resets on manual < / > navigation, and hides carousel chrome when only 1 lot is present.
 */
export function HeroAuctionShowcase({ lots }: { lots: readonly Auction[] }) {
  const [rawIndex, setRawIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const count = lots.length;
  const hasMultiple = count > 1;
  const activeIndex = count > 0 ? rawIndex % count : 0;
  const activeLot = count > 0 ? lots[activeIndex] : undefined;

  const isLive = !!activeLot && ACTIVE_STATUSES.includes(activeLot.status);

  const detail = useQuery({
    ...auctionQuery(activeLot?.id ?? ''),
    enabled: isLive,
  });

  useLiveInvalidate(
    activeLot ? [`auction:${activeLot.id}`] : [],
    activeLot ? [auctionKeys.detail(activeLot.id)] : [],
  );

  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const resetProgress = useCallback(() => {
    elapsedRef.current = 0;
    lastTickRef.current = Date.now();
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  useEffect(() => {
    if (!hasMultiple || isHovered) {
      lastTickRef.current = null;
      return;
    }
    lastTickRef.current = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const delta = Math.min(Math.max(0, now - prev), 250);
      elapsedRef.current += delta;

      if (elapsedRef.current >= AUTOPLAY_MS) {
        elapsedRef.current = 0;
        if (progressRef.current) {
          progressRef.current.style.transform = 'scaleX(0)';
        }
        setRawIndex((idx) => (idx + 1) % count);
        return;
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, elapsedRef.current / AUTOPLAY_MS)})`;
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [hasMultiple, isHovered, count]);

  const goPrev = () => {
    if (!hasMultiple) return;
    resetProgress();
    setRawIndex((idx) => (idx - 1 + count) % count);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    resetProgress();
    setRawIndex((idx) => (idx + 1) % count);
  };

  if (!activeLot) return <NextSessionPanel />;

  const latestBid = detail.data?.bids?.[0];
  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;

  return (
    <div
      data-testid="hero-showcase-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="nx-panel-in relative overflow-hidden rounded-[24px] border border-[#c3a47b]/30 bg-[linear-gradient(168deg,rgba(19,26,20,0.82)_0%,rgba(11,15,13,0.90)_100%)] shadow-[0_30px_80px_rgba(4,7,4,0.68),inset_0_1px_0_rgba(255,248,232,0.09)] backdrop-blur-md"
    >
      {/* Thin champagne-gold hairline along the top edge */}
      <div className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px bg-[linear-gradient(90deg,transparent,rgba(219,195,156,0.58),transparent)]" aria-hidden="true" />

      {/* Stacked slides for smooth 500ms cross-fade + subtle slide/scale without height jumps */}
      <div className="grid">
        {lots.map((lot, idx) => {
          const isCurrent = idx === activeIndex;
          const lotIsActive = lot.status === 'ACTIVE';
          const lead = leadingAmount(lot);

          return (
            <div
              key={lot.id}
              aria-hidden={!isCurrent}
              className={`col-start-1 row-start-1 flex flex-col transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isCurrent
                  ? 'z-10 opacity-100 translate-x-0 scale-100 pointer-events-auto'
                  : 'z-0 opacity-0 translate-x-2.5 scale-[0.985] pointer-events-none'
              }`}
            >
              {/* Product visual with top-corner LIVE badge and countdown */}
              <div className="relative h-[clamp(96px,15vh,165px)] w-full overflow-hidden bg-black/50 lg:h-[clamp(140px,23vh,235px)]">
                <ProductImage
                  src={lot.image_ref_snapshot}
                  alt={lot.product_title_snapshot}
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,15,13,0.42)_0%,transparent_40%,rgba(11,15,13,0.86)_100%)]"
                  aria-hidden="true"
                />

                {/* Top-left: LIVE badge (never truncated) */}
                <span
                  data-testid={isCurrent ? 'hero-live-badge' : undefined}
                  className={`absolute left-3.5 top-3.5 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] backdrop-blur-md ${
                    lotIsActive
                      ? 'border-[#b8503f]/55 bg-[#1b110f]/82 text-[#f6cbc0]'
                      : 'border-[#c3a47b]/45 bg-[#161a14]/82 text-[#dbc39c]'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${lotIsActive ? 'bg-[#e0644f] nx-live-dot' : 'bg-[#c3a47b]'}`} />
                  {lotIsActive ? 'TRỰC TIẾP' : 'SẮP MỞ'}
                </span>

                {/* Top-right: Countdown with proper spacing */}
                <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-medium text-[#f0e4cc] backdrop-blur-md">
                  <Icon name="timer" className="text-[14px] text-[#c3a47b]" />
                  <MechanicalCountdown
                    deadline={lotIsActive ? lot.ends_at : lot.starts_at}
                    serverTime={isCurrent ? detail.data?.server_time : undefined}
                    ended={!ACTIVE_STATUSES.includes(lot.status)}
                    compact
                  />
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-col gap-[clamp(0.5rem,1.2vh,0.875rem)] p-[clamp(0.875rem,1.8vh,1.5rem)]">
                {/* Title + balanced Carousel navigation */}
                <div className="flex items-start justify-between gap-3">
                  <a
                    href={'#/auctions/' + lot.id}
                    tabIndex={isCurrent ? 0 : -1}
                    className="min-w-0 flex-1 line-clamp-2 font-serif text-[clamp(1.0625rem,1.45vw,1.45rem)] leading-[1.22] text-[#f6f5ef] transition-colors hover:text-[#dbc39c]"
                  >
                    {lot.product_title_snapshot}
                  </a>

                  {hasMultiple && (
                    <div className="mt-0.5 flex shrink-0 items-center gap-1.5" aria-label="Điều hướng phiên nổi bật">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Phiên trước"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c3a47b]/45 bg-black/35 text-[#dbc39c] transition-colors hover:border-[#dbc39c] hover:bg-[#c3a47b]/20"
                      >
                        <Icon name="chevron_left" className="text-[16px]" />
                      </button>
                      <span
                        data-testid={isCurrent ? 'hero-carousel-counter' : undefined}
                        className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-[#dbc39c]/90"
                      >
                        {counterLabel}
                      </span>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Phiên tiếp theo"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c3a47b]/45 bg-black/35 text-[#dbc39c] transition-colors hover:border-[#dbc39c] hover:bg-[#c3a47b]/20"
                      >
                        <Icon name="chevron_right" className="text-[16px]" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Prominent Leading Price */}
                <div>
                  <LivePrice
                    amount={lead}
                    label={lot.highest_amount ? 'Mức giá dẫn đầu' : 'Giá khởi điểm'}
                  />
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[clamp(11px,0.8vw,12px)] text-white/70">
                    <span>
                      <strong className="font-semibold tabular-nums text-white/95">{lot.bid_count}</strong> lượt đặt
                    </span>
                    <span className="text-white/30" aria-hidden="true">•</span>
                    <span>
                      <strong className="font-semibold tabular-nums text-white/95">{lot.bidder_count}</strong> người tham gia
                    </span>
                    <span className="text-white/30" aria-hidden="true">•</span>
                    <span>
                      Bước giá <strong className="font-semibold tabular-nums text-[#dbc39c]">+{vnd(lot.bid_increment)}</strong>
                    </span>
                  </p>
                </div>

                {/* Full-width primary CTA */}
                <button
                  type="button"
                  tabIndex={isCurrent ? 0 : -1}
                  onClick={() => go('auctions/' + lot.id + (lotIsActive ? '?amount=' + nextMinimum(lot).toString() : ''))}
                  className="sylva-btn-liquid group mt-0.5 !h-[clamp(2.5rem,4.6vh,3rem)] w-full whitespace-nowrap !text-[12px]"
                >
                  <span>{lotIsActive ? 'Đặt giá ngay' : 'Xem phiên đấu giá'}</span>
                  <Icon name="arrow_forward" className="text-[17px] transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Single-line latest bidding activity strip directly below CTA */}
      <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-black/25 px-[clamp(0.875rem,1.8vh,1.5rem)] py-[clamp(0.5rem,1vh,0.75rem)] text-[11.5px]">
        <div className="flex min-w-0 items-center gap-2 text-white/65">
          <Icon name="history" className="shrink-0 text-[15px] text-[#c3a47b]/85" />
          {detail.isPending ? (
            <span className="h-3.5 w-40 animate-pulse rounded bg-white/10" aria-hidden="true" />
          ) : latestBid ? (
            <p className="truncate">
              <span className="text-white/45">Mới nhất:</span>{' '}
              <span className="font-medium text-white/90">
                {latestBid.mine ? 'Bạn' : bidderTag(latestBid.bidder_label)}
              </span>{' '}
              đặt <span className="font-serif text-[13px] tabular-nums text-[#dbc39c]">{vnd(latestBid.amount)}</span>{' '}
              <span className="text-white/45">({relativeTime(latestBid.accepted_at, detail.data?.server_time)})</span>
            </p>
          ) : (
            <p className="truncate text-white/50">
              Hoạt động gần đây: Chưa có lượt đặt giá — hãy mở đầu phiên
            </p>
          )}
        </div>
        <a
          href={'#/auctions/' + activeLot.id}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[#c3a47b] transition-colors hover:text-[#dbc39c]"
        >
          Lịch sử
          <Icon name="arrow_forward" className="text-[13px]" />
        </a>
      </div>

      {/* 2px champagne-gold autoplay progress bar along bottom edge */}
      {hasMultiple && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10" aria-hidden="true">
          <div
            ref={progressRef}
            data-testid="hero-carousel-progress"
            className="h-full w-full origin-left bg-gradient-to-r from-[#c3a47b] via-[#ebd4ad] to-[#c3a47b] transition-transform duration-75 ease-linear"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      )}
    </div>
  );
}
