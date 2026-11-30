import type { AuctionEvent } from '../auctions/types';

/** The soonest session of the shared calendar that has not started at {@code now}. */
export const nextSession = (events: readonly AuctionEvent[] | undefined, now: number) =>
  [...(events ?? [])].filter((e) => Date.parse(e.starts_at) > now).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];

export const countdownParts = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    ['Ngày', Math.floor(total / 86400)],
    ['Giờ', Math.floor(total / 3600) % 24],
    ['Phút', Math.floor(total / 60) % 60],
    ['Giây', total % 60],
  ] as const;
};
