import { useEffect, useMemo, useState } from 'react';

/**
 * Renders a string of digits/separators where ONLY the individual digit characters that change
 * trigger the refined flip-number animation. Static digits and colons never re-animate.
 */
function AnimatedDigits({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, idx) => {
        const isDigit = ch >= '0' && ch <= '9';
        if (!isDigit) {
          return (
            <span key={`sep-${idx}`} className="inline-block whitespace-pre">
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          );
        }
        return (
          <span key={`slot-${idx}`} className="inline-block overflow-hidden align-bottom">
            <span key={`${idx}-${ch}`} className="nx-digit">
              {ch}
            </span>
          </span>
        );
      })}
    </>
  );
}

/**
 * A restrained flip-number countdown.
 *
 * The remaining time is always recomputed from the auction's own end instant (and the server's
 * clock when it is known), never decremented from a local counter, so a refresh, a suspended
 * background tab, a reconnect or a late render cannot make it drift. Only the digits that changed
 * re-animate.
 */
export function MechanicalCountdown({
  deadline,
  serverTime,
  ended = false,
  className = '',
  compact = false,
}: {
  deadline: unknown;
  serverTime?: unknown;
  /** The auction has closed/cancelled: show zeros rather than counting. */
  ended?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!serverTime) return;
    const t = setTimeout(() => {
      const parsed = new Date(String(serverTime)).getTime();
      if (!Number.isNaN(parsed)) setOffset(parsed - Date.now());
    }, 0);
    return () => clearTimeout(t);
  }, [serverTime]);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (ended) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    const onVisible = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ended]);

  const total = useMemo(() => {
    if (!deadline || ended) return 0;
    const end = new Date(String(deadline)).getTime();
    if (Number.isNaN(end)) return 0;
    return Math.max(0, end - (now + offset));
  }, [deadline, ended, now, offset]);

  const days = Math.floor(total / 86_400_000);
  const hours = Math.floor((total % 86_400_000) / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);

  if (compact) {
    const pad = (n: number) => String(n).padStart(2, '0');
    const text = days > 0 ? `${days} ngày ${pad(hours)}:${pad(minutes)}` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    return (
      <span className={`inline-flex items-center whitespace-nowrap font-mono tabular-nums ${className}`} aria-live="off" aria-label={`Còn ${text}`}>
        <AnimatedDigits text={text} />
      </span>
    );
  }

  const cells: { value: number; unit: string }[] = days > 0
    ? [{ value: days, unit: 'ngày' }, { value: hours, unit: 'giờ' }, { value: minutes, unit: 'phút' }]
    : [{ value: hours, unit: 'giờ' }, { value: minutes, unit: 'phút' }, { value: seconds, unit: 'giây' }];

  return (
    <span className={`inline-flex items-end gap-1.5 ${className}`} aria-live="off">
      {cells.map((c, i) => {
        const text = String(c.value).padStart(2, '0');
        return (
          <span key={c.unit} className="inline-flex items-end gap-1.5">
            <span className="flex flex-col items-center">
              <span className="font-serif text-[26px] leading-none tabular-nums tracking-tight text-[#f4f5f1] overflow-hidden">
                <AnimatedDigits text={text} />
              </span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-white/40">{c.unit}</span>
            </span>
            {i < cells.length - 1 && <span className="pb-4 text-[#c3a47b]/50 text-sm">:</span>}
          </span>
        );
      })}
      <span className="sr-only">{`Còn ${days > 0 ? days + ' ngày ' : ''}${hours} giờ ${minutes} phút ${seconds} giây`}</span>
    </span>
  );
}
