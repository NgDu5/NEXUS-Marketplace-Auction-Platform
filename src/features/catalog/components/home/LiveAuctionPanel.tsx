import { useEffect, useRef, useState } from 'react';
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
import { LivePrice } from './LivePrice';

const ACTIVE_STATUSES = ['ACTIVE', 'SCHEDULED'];

const bidderTag = (label: string) => {
  const match = /([0-9a-f]{6})\s*$/i.exec(label);
  return match ? '#' + match[1] : label;
};

/**
 * The live auction panel: status, title, leading price, bid count, remaining time, primary bid
 * action and recent bidding activity, all driven by real backend auction events.
 */
export function LiveAuctionPanel({ lot }: { lot: Auction | undefined }) {
  const live = !!lot && ACTIVE_STATUSES.includes(lot.status);
  const detail = useQuery({ ...auctionQuery(lot?.id ?? ''), enabled: live });

  useLiveInvalidate(lot ? [`auction:${lot.id}`] : [], lot ? [auctionKeys.detail(lot.id)] : []);

  const lead = lot ? leadingAmount(lot) : null;
  const recent = (detail.data?.bids ?? []).slice(0, 3);
  const isActive = lot?.status === 'ACTIVE';

  // Track seen sequence numbers per lot so only newly arriving live bids trigger the amount highlight.
  const seenRef = useRef<{ lotId: string | undefined; maxSeq: number | null }>({
    lotId: lot?.id,
    maxSeq: null,
  });
  const [freshSeq, setFreshSeq] = useState<number | null>(null);

  useEffect(() => {
    if (seenRef.current.lotId !== lot?.id) {
      seenRef.current = { lotId: lot?.id, maxSeq: null };
      setFreshSeq(null);
    }
    const topSeq = recent[0]?.sequence_number ?? null;
    if (topSeq === null) return;
    if (seenRef.current.maxSeq === null) {
      seenRef.current.maxSeq = topSeq;
      return;
    }
    if (topSeq > seenRef.current.maxSeq) {
      seenRef.current.maxSeq = topSeq;
      setFreshSeq(topSeq);
    }
  }, [lot?.id, recent]);

  return (
    <div className="nx-panel-in relative overflow-hidden rounded-[24px] border border-[#c3a47b]/25 bg-[linear-gradient(168deg,rgba(25,33,24,0.88)_0%,rgba(16,22,15,0.93)_58%,rgba(12,17,11,0.96)_100%)] shadow-[0_30px_80px_rgba(4,7,4,0.6),inset_0_1px_0_rgba(255,248,232,0.08)] backdrop-blur-xl">
      {/* Thin champagne-gold hairline along the top edge */}
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(219,195,156,0.58),transparent)]" aria-hidden="true" />

      {lot ? (
        <div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] md:divide-x md:divide-y-0">
          {/* ---- The auction itself ---- */}
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] ${
                isActive ? 'border-[#b8503f]/45 bg-[#b8503f]/16 text-[#f0bfb0]' : 'border-[#c3a47b]/35 bg-[#c3a47b]/12 text-[#dbc39c]'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-[#e0644f] nx-live-dot' : 'bg-[#c3a47b]'}`} />
                {isActive ? 'ĐANG ĐẤU GIÁ' : 'SẮP MỞ'}
              </span>
              <span className="truncate text-right text-[9.5px] text-white/40">{isActive ? 'Đang diễn ra' : 'Sắp mở'}</span>
            </div>

            <div>
              <a href={'#/auctions/' + lot.id} className="block font-serif text-[20px] leading-[1.24] text-[#f6f5ef] transition-colors hover:text-[#dbc39c]">
                {lot.product_title_snapshot}
              </a>
              <p className="mt-1 text-[10.5px] text-white/42">Mã phiên {lot.sku_snapshot}</p>
            </div>

            <div>
              <LivePrice amount={lead} label={lot.highest_amount ? 'Mức giá dẫn đầu' : 'Giá khởi điểm'} />
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-white/58">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="gavel" className="text-[15px] text-[#c3a47b]" />
                  <span className="tabular-nums text-[12px] text-white/90">{lot.bid_count}</span> lượt đặt giá
                </span>
                <span className="h-3 w-px bg-white/12" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="group" className="text-[15px] text-[#c3a47b]" />
                  <span className="tabular-nums text-[12px] text-white/90">{lot.bidder_count}</span> người tham gia
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[10.5px] text-white/48">
                <Icon name="timer" className="text-[15px] text-[#c3a47b]/80" />
                {isActive ? 'Kết thúc sau' : 'Mở sau'}
              </span>
              <MechanicalCountdown
                deadline={isActive ? lot.ends_at : lot.starts_at}
                serverTime={detail.data?.server_time}
                ended={!ACTIVE_STATUSES.includes(lot.status)}
                compact
                className="text-[16px] text-[#f0e4cc]"
              />
            </div>

            <button
              type="button"
              onClick={() => go('auctions/' + lot.id + (isActive ? '?amount=' + nextMinimum(lot).toString() : ''))}
              className="sylva-btn-liquid group !h-12 w-full whitespace-nowrap !px-4 !text-[12px]"
            >
              <span>{isActive ? 'Đặt giá ngay' : 'Xem phiên đấu giá'}</span>
              <Icon name="arrow_forward" className="text-[17px] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            {isActive && (
              <p className="-mt-2 text-center text-[10px] leading-relaxed text-white/42">
                Tối thiểu tiếp theo <span className="tabular-nums text-white/68">{vnd(nextMinimum(lot))}</span>
              </p>
            )}
          </div>

          {/* ---- Recent bidding activity ---- */}
          <div className="flex flex-col gap-2.5 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-white/48">Hoạt động gần đây</h3>
              <a href={'#/auctions/' + lot.id} aria-label="Xem toàn bộ lượt đặt giá" className="text-[#c3a47b]/75 transition-colors hover:text-[#dbc39c]">
                <Icon name="arrow_forward" className="text-[15px]" />
              </a>
            </div>
            {detail.isPending ? (
              <ul className="flex flex-col gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((i) => <li key={i} className="h-[46px] animate-pulse rounded-lg bg-white/[0.035]" />)}
              </ul>
            ) : recent.length === 0 ? (
              <div className="flex flex-1 flex-col justify-center rounded-lg border border-dashed border-white/10 px-3 py-5 text-center">
                <p className="text-[10.5px] leading-relaxed text-white/42">Chưa có lượt đặt giá.</p>
                <p className="mt-1 text-[10px] leading-relaxed text-white/30">Hãy là người mở đầu phiên.</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {recent.map((b, index) => {
                  const isFresh = freshSeq === b.sequence_number;
                  return (
                    <li
                      key={b.sequence_number}
                      className={`nx-row-in flex min-h-[46px] items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-300 ${
                        index === 0 ? 'bg-[#c3a47b]/[0.10] border border-[#c3a47b]/18' : 'bg-white/[0.025] border border-transparent'
                      }`}
                      style={isFresh ? undefined : { animationDelay: `${660 + index * 100}ms` }}
                    >
                      <span className={`h-7 w-[2px] shrink-0 rounded-full ${index === 0 ? 'bg-[#dbc39c]/80' : 'bg-white/12'}`} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-baseline gap-1.5 text-[11px] leading-tight text-white/88">
                          <span className="truncate font-medium" title={b.mine ? 'Bạn' : b.bidder_label}>
                            {b.mine ? 'Bạn' : bidderTag(b.bidder_label)}
                          </span>
                          <span className="shrink-0 text-[9px] tabular-nums text-white/34">lượt {b.sequence_number}</span>
                        </p>
                        <p className="mt-0.5 truncate text-[9.5px] text-white/42">{relativeTime(b.accepted_at, detail.data?.server_time)}</p>
                      </div>
                      <span
                        className={`shrink-0 whitespace-nowrap font-serif text-[13px] tabular-nums ${
                          index === 0 ? 'text-[#dbc39c]' : 'text-white/75'
                        } ${isFresh ? 'nx-bid-highlight' : ''}`}
                      >
                        {vnd(b.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            <dl className="mt-auto flex flex-col gap-1.5 border-t border-white/10 pt-3 text-[10.5px]">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-white/42">Giá khởi điểm</dt>
                <dd className="tabular-nums text-white/70">{vnd(lot.starting_price)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-white/42">Bước giá</dt>
                <dd className="tabular-nums text-white/70">+{vnd(lot.bid_increment)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-white/42">Người ủy thác</dt>
                <dd className="truncate pl-3 text-white/70">{lot.seller_name}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <div className="p-6 py-9 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#c3a47b]/70">
            <Icon name="hourglass_empty" className="text-[21px]" />
          </div>
          <h3 className="font-serif text-[18px] text-[#f4f5f1]">Chưa có phiên đang mở</h3>
          <p className="mx-auto mt-2 max-w-[250px] text-[11px] leading-relaxed text-white/45">
            Các hiện vật mới đang được giám định và lên lịch. Xem lịch để biết phiên kế tiếp.
          </p>
          <a href="#/auctions" className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#c3a47b] hover:text-[#dbc39c]">
            Xem lịch đấu giá
            <Icon name="arrow_forward" className="text-[14px]" />
          </a>
        </div>
      )}
    </div>
  );
}
