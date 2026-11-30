import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { announcementsQuery, type Announcement } from './api';
import { Icon } from '../../shared/ui/Icon';

const SEEN_KEY = 'nexus-dismissed-announcements';

function dismissed(): string[] {
  try { const raw = window.localStorage.getItem(SEEN_KEY); const list = raw ? (JSON.parse(raw) as unknown) : []; return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(-20) : []; } catch { return []; }
}
function remember(id: string) {
  try { window.localStorage.setItem(SEEN_KEY, JSON.stringify([...dismissed(), id].slice(-20))); } catch { /* private window: the bar simply comes back on the next visit */ }
}

/**
 * The running banner at the top of the site. It says what the platform has announced to everyone (today: that an administrator moved a common auction day, from which day to which) until the announcement expires.
 * The text runs across the bar; it stands still when the visitor asks the system for less motion, and while the pointer or the keyboard is on it. Each line can be closed, and stays closed on this device.
 * While the bar shows, the page gets the class `has-ticker`, which lowers the fixed headers (see global.css).
 */
export function AnnouncementTicker() {
  const q = useQuery(announcementsQuery());
  const [closed, setClosed] = useState<string[]>(dismissed);
  const lines: Announcement[] = (q.data ?? []).filter((a) => !closed.includes(a.id));
  const visible = lines.length > 0;
  useEffect(() => {
    document.body.classList.toggle('has-ticker', visible);
    return () => document.body.classList.remove('has-ticker');
  }, [visible]);
  if (!visible) return null;
  // the same text twice, side by side, so the run is seamless; the second copy is hidden from a screen reader
  const run = (hidden: boolean) => <span className="inline-flex shrink-0 items-center gap-12 pr-12" aria-hidden={hidden || undefined}>{lines.map((a) => <span key={a.id} className="whitespace-nowrap">{a.message}</span>)}</span>;
  return <div role="region" aria-label="Thông báo từ quản trị" data-testid="announcement-ticker"
    className="fixed top-0 inset-x-0 z-[70] h-9 bg-primary text-on-primary flex items-center gap-2 px-3 text-[13px] font-medium">
    <Icon name="campaign" className="text-[18px] shrink-0" />
    <div className="ticker-window relative flex-1 min-w-0 overflow-hidden" tabIndex={0} aria-live="polite">
      <div className="ticker-track flex w-max">{run(false)}{run(true)}</div>
    </div>
    <button type="button" className="shrink-0 grid place-items-center size-7 rounded-full hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" aria-label="Đóng thông báo"
      onClick={() => { for (const a of lines) remember(a.id); setClosed(dismissed()); }}><Icon name="close" className="text-[18px]" /></button>
  </div>;
}
