import { useCountdown } from '../hooks/useCountdown';
export function Countdown({ deadline, serverTime, className = '' }: { deadline: unknown; serverTime?: unknown; className?: string }) {
  const c = useCountdown(deadline, serverTime);
  return <span className={`font-mono tabular-nums ${className}`} aria-live="off">{c.text}</span>;
}
