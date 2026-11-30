import { useEffect, useRef, useState } from 'react';
import { vnd } from '../../../../shared/lib/format';

/**
 * The leading price of a lot.
 *
 * Driven strictly by real server value changes: when a confirmed bid raises the leading amount,
 * the old price transitions upward out of view while the new price rises in with a brief
 * champagne-gold highlight (~580ms). Kept strictly on a single line across all viewports.
 */
export function LivePrice({
  amount,
  className = '',
  label,
}: {
  /** The authoritative leading amount, exactly as the API returned it. */
  amount: string | null | undefined;
  className?: string;
  label?: string;
}) {
  const [state, setState] = useState<{
    shown: string | null | undefined;
    previous: string | null | undefined;
    changes: number;
  }>({ shown: amount, previous: null, changes: 0 });
  const last = useRef(amount);

  useEffect(() => {
    if (amount === last.current) return;
    const prev = last.current;
    last.current = amount;
    setState((s) => ({ shown: amount, previous: prev, changes: s.changes + 1 }));
    const clearPrev = setTimeout(() => {
      setState((s) => (s.previous === prev ? { ...s, previous: null } : s));
    }, 620);
    return () => clearTimeout(clearPrev);
  }, [amount]);

  return (
    <span className={`relative inline-flex max-w-full flex-col ${className}`} data-testid="live-price">
      <span className="relative inline-flex max-w-full items-baseline overflow-hidden py-0.5">
        {/* Brief champagne-gold highlight only when a real confirmed bid changes the price */}
        {state.changes > 0 && (
          <span
            key={`flash-${state.changes}`}
            aria-hidden="true"
            className="nx-price-flash pointer-events-none absolute -inset-x-2 inset-y-0 rounded-lg"
          />
        )}
        {/* Outgoing previous price transitions upward and out */}
        {state.previous != null && (
          <span
            key={`out-${state.changes}`}
            aria-hidden="true"
            className="nx-price-out pointer-events-none absolute inset-x-0 top-0.5 whitespace-nowrap font-serif text-[clamp(1.375rem,2vw,2rem)] leading-none tracking-tight tabular-nums text-[#dbc39c]/75"
          >
            {vnd(state.previous)}
          </span>
        )}
        {/* Current authoritative price transitions upward into view */}
        <span
          key={`in-${state.changes}`}
          className={`${state.changes > 0 ? 'nx-price-in' : ''} relative max-w-full truncate whitespace-nowrap font-serif text-[clamp(1.375rem,2vw,2rem)] leading-tight tracking-tight tabular-nums text-[#f6f1e4]`}
        >
          {vnd(state.shown)}
        </span>
      </span>
      {label && <span className="mt-1.5 text-[10.5px] tracking-[0.01em] text-white/48">{label}</span>}
    </span>
  );
}
