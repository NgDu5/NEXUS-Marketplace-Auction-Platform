import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEventsQuery } from '../../../auctions/api';
import { countdownParts, nextSession } from '../../sessionClock';
import { Icon } from '../../../../shared/ui/Icon';


const when = (iso: string) => {
  const at = new Date(iso);
  const zone = 'Asia/Ho_Chi_Minh';
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }).format(at);
  const day = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', timeZone: zone }).format(at);
  return `${time} · ${day}`;
};

const shell = 'nx-panel-in relative overflow-hidden rounded-[24px] border border-[#c3a47b]/25 bg-[#0c110d]/78 p-7 text-center shadow-[0_30px_80px_rgba(4,7,4,0.65),inset_0_1px_0_rgba(255,248,232,0.08)] backdrop-blur-md';

/** Shown on the home page while no lot is open: when the next shared auction session starts, counted down on the server's clock. */
export function NextSessionPanel() {
  const events = useQuery(auctionEventsQuery(60_000));
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const serverTime = events.data?.[0]?.server_time;
  const offset = serverTime && events.dataUpdatedAt ? Date.parse(serverTime) - events.dataUpdatedAt : 0;
  const now = tick + offset;
  const next = nextSession(events.data, now);
  const running = events.data?.some((e) => e.phase === 'RUNNING');

  return (
    <div data-testid="hero-showcase-empty" className={shell}>
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(219,195,156,0.55),transparent)]" aria-hidden="true" />
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#c3a47b]/75">
        <Icon name="hourglass_empty" className="text-[22px]" />
      </div>
      {next ? (
        <>
          <h3 className="font-serif text-[20px] text-[#f4f5f1]">Phiên đấu giá tiếp theo</h3>
          <p className="mt-1 text-[12.5px] text-[#dbc39c]">Mở lúc {when(next.starts_at)}</p>
          <div className="mt-4 grid grid-cols-4 gap-2" role="timer" aria-label="Thời gian còn lại đến phiên tiếp theo">
            {countdownParts(Date.parse(next.starts_at) - now).map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-black/30 py-2.5">
                <span className="block font-serif text-[24px] leading-none tabular-nums text-[#f4f5f1]">{String(value).padStart(2, '0')}</span>
                <span className="mt-1 block text-[10.5px] text-white/50">{label}</span>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-3 max-w-[280px] text-[11.5px] leading-relaxed text-white/50">
            {running ? 'Phiên đang diễn ra chưa có sản phẩm nào. ' : ''}Theo dõi lịch để chuẩn bị đặt giá đúng giờ.
          </p>
        </>
      ) : (
        <>
          <h3 className="font-serif text-[20px] text-[#f4f5f1]">Chưa có phiên đang mở</h3>
          <p className="mx-auto mt-2 max-w-[260px] text-[12px] leading-relaxed text-white/55">Lịch phiên mới đang được chuẩn bị.</p>
        </>
      )}
      <a href="#/auctions" className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#c3a47b] hover:text-[#dbc39c]">
        Xem lịch đấu giá
        <Icon name="arrow_forward" className="text-[15px]" />
      </a>
    </div>
  );
}
