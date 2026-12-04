import type { CSSProperties } from 'react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { AuctionEvent } from '../../../auctions/types';
import { dayLabel, eventLabel, eventWindow } from '../../../auctions/model';
import { followAuction, unfollowAuction, watchKeys, watchQuery } from '../../../auctions/watch';
import { useSession } from '../../../identity/hooks/useSession';
import { useAction } from '../../../../shared/hooks/useAction';
import { useScrollReveal } from '../../../../shared/hooks/useScrollReveal';
import { Icon } from '../../../../shared/ui/Icon';
import { FernOrnament, LeafEmblem } from './Botanical';

/**
 * The next session on the calendar.
 *
 * Uses the dedicated Nexus estate conservatory event atmosphere (`nexus-auction-event.webp`)
 * as a generic atmospheric backdrop while rendering the real backend event title, date, window,
 * and authenticated reminder API control as independent HTML above it.
 */
export function UpcomingAuction({ event, lotId }: { event: AuctionEvent | undefined; lotId: string | undefined }) {
  const { ref, shown } = useScrollReveal<HTMLElement>();
  const { me, can } = useSession();
  const session = event?.phase === 'UPCOMING' ? event : undefined;
  const canFollow = !!me && can('AUCTION.BID') && !!lotId && !!session;
  const status = useQuery(watchQuery(lotId ?? '', canFollow));
  const action = useAction([watchKeys.all]);
  const [justConfirmed, setJustConfirmed] = useState(false);
  const following = status.data?.following ?? false;
  const remind = status.data?.remind ?? false;
  const isReminded = following && remind;

  const toggle = () => {
    if (!lotId) return;
    action.mutate(
      () => (following ? unfollowAuction(lotId) : followAuction(lotId, true)),
      { onSuccess: () => setJustConfirmed(true) },
    );
  };

  return (
    <section
      ref={ref}
      data-shown={shown}
      className="nx-reveal relative flex w-full flex-col"
      style={{ '--reveal-delay': '110ms' } as CSSProperties}
      aria-labelledby="upcoming-title"
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="nx-eyebrow flex items-center gap-2 text-[9.5px]">
            <LeafEmblem className="h-3.5 w-3.5 text-[#c3a47b]" />
            Trên lịch
          </p>
          <h2 id="upcoming-title" className="mt-1.5 font-serif text-[22px] leading-tight text-[#f4f5f1] sm:text-[25px]">
            Phiên đấu giá tiếp theo
          </h2>
        </div>
        <a href="#/auctions" className="group inline-flex shrink-0 items-center gap-1.5 pb-1 text-[11px] text-[#c3a47b]/85 transition-colors hover:text-[#dbc39c]">
          Xem lịch
          <Icon name="arrow_forward" className="nx-lot-card-arrow text-[14px]" />
        </a>
      </div>

      {!session ? (
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[20px] border border-dashed border-[#c3a47b]/25 bg-[#151b14] px-6 py-9 text-center">
          <img
            src="/assets/living-vault/nexus-auction-event.webp"
            srcSet="/assets/living-vault/nexus-auction-event-800.webp 800w, /assets/living-vault/nexus-auction-event.webp 1376w"
            sizes="(max-width: 1024px) 100vw, 42vw"
            width={1376}
            height={768}
            loading="lazy"
            decoding="async"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-25"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,rgba(16,22,15,0.86),rgba(14,19,13,0.92))]" aria-hidden="true" />
          <FernOrnament className="pointer-events-none absolute -right-6 top-1/2 h-40 w-24 -translate-y-1/2 opacity-[0.4]" opacity={0.38} />
          <p className="relative font-serif text-[19px] text-[#f2f3ef]">Chưa có phiên kế tiếp</p>
          <p className="relative mt-1.5 max-w-[36ch] text-[11px] leading-relaxed text-white/48">
            Sàn sẽ công bố lịch đấu giá ngay khi phiên mới được mở.
          </p>
          <a href="#/auctions" className="relative mt-4 inline-flex items-center gap-1.5 text-[11px] text-[#c3a47b] transition-colors hover:text-[#dbc39c]">
            Xem lịch đấu giá
            <Icon name="arrow_forward" className="text-[14px]" />
          </a>
        </div>
      ) : (
        <div className="group relative flex flex-1 flex-col overflow-hidden rounded-[20px] border border-[#c3a47b]/24 bg-[#141a13] shadow-[0_22px_54px_rgba(5,8,5,0.42)]">
          {/* Bespoke atmospheric luxury estate auction conservatory backdrop */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <img
              src="/assets/living-vault/nexus-auction-event.webp"
              srcSet="/assets/living-vault/nexus-auction-event-800.webp 800w, /assets/living-vault/nexus-auction-event.webp 1376w"
              sizes="(max-width: 1024px) 100vw, 42vw"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              alt=""
              className="h-full w-full object-cover object-[72%_52%] opacity-85 transition-transform duration-700 group-hover:scale-[1.02]"
            />
            {/* Smooth left-to-right scrim: crisp readability on left, warm golden gallery on right */}
            <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(14,20,14,0.95)_0%,rgba(16,22,15,0.88)_44%,rgba(16,22,15,0.52)_72%,rgba(14,19,13,0.34)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,transparent,rgba(12,17,11,0.72))]" />
          </div>

          <div className="relative flex flex-1 flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <div className="flex items-center gap-5">
              {/* The date, as a calendar leaf */}
              <div className="flex h-[74px] w-[62px] shrink-0 flex-col items-center justify-center rounded-xl border border-[#c3a47b]/35 bg-black/50 backdrop-blur-md">
                <span className="font-serif text-[26px] leading-none tabular-nums text-[#f6f5ef]">
                  {new Date(session.starts_at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit' })}
                </span>
                <span className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#dbc39c]/90">
                  Th {new Date(session.starts_at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', month: '2-digit' })}
                </span>
              </div>

              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.16em] text-[#dbc39c]/85">
                  <span className="h-1 w-1 rounded-full bg-[#c3a47b]" />
                  Sắp diễn ra
                </p>
                <h3 className="mt-1 font-serif text-[19px] leading-snug text-[#f6f5ef] sm:text-[21px]">{eventLabel(session)}</h3>
                <p className="mt-1 text-[11.5px] text-white/62">{dayLabel(session.starts_at)}</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11.5px] text-white/55">
                  <Icon name="schedule" className="text-[13px] text-[#c3a47b]/80" />
                  {eventWindow(session)}
                </p>
                <p className="mt-2 text-[11px] text-[#dbc39c]/90">
                  {session.lot_count > 0 ? `${session.lot_count} sản phẩm đã đăng ký` : 'Đang nhận đăng ký sản phẩm'}
                </p>
              </div>
            </div>

            {/* Reminder control — retains exact dimensions across states, confirms only after API */}
            <div className="relative flex flex-col items-stretch gap-1.5 sm:items-end">
              {canFollow ? (
                <>
                  <button
                    type="button"
                    onClick={toggle}
                    disabled={action.isPending || status.isPending}
                    aria-pressed={isReminded}
                    className={`inline-flex h-11 min-w-[148px] items-center justify-center gap-2 rounded-full border px-5 text-[11.5px] font-medium backdrop-blur-md transition-colors disabled:opacity-60 ${
                      isReminded
                        ? 'border-[#c3a47b]/55 bg-[#1b2419]/85 text-[#dbc39c]'
                        : 'border-white/22 bg-black/45 text-white/90 hover:border-[#c3a47b]/55 hover:text-[#dbc39c]'
                    } ${justConfirmed && isReminded ? 'nx-border-glow' : ''}`}
                  >
                    <Icon
                      name={isReminded ? 'check_circle' : 'notifications_none'}
                      className={`text-[17px] ${justConfirmed && isReminded ? 'nx-bell-confirm' : ''}`}
                    />
                    <span className="whitespace-nowrap">
                      {action.isPending ? 'Đang lưu…' : isReminded ? 'Đã nhắc tôi' : 'Nhắc tôi'}
                    </span>
                  </button>
                  {justConfirmed && isReminded && (
                    <p role="status" className="text-[10px] text-[#dbc39c]/90">Đã đăng ký nhắc cho phiên này.</p>
                  )}
                  {action.error && (
                    <p role="alert" className="max-w-[210px] text-right text-[10px] leading-relaxed text-red-300/90">
                      Không đăng ký được nhắc. Vui lòng thử lại.
                    </p>
                  )}
                </>
              ) : (
                <a
                  href="#/auctions"
                  className="inline-flex h-11 min-w-[148px] items-center justify-center gap-2 rounded-full border border-white/22 bg-black/45 px-5 text-[11.5px] font-medium text-white/90 backdrop-blur-md transition-colors hover:border-[#c3a47b]/55 hover:text-[#dbc39c]"
                >
                  <Icon name="notifications_none" className="text-[17px]" />
                  <span className="whitespace-nowrap">{me ? 'Xem phiên để nhận nhắc' : 'Đăng nhập để nhận nhắc'}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
