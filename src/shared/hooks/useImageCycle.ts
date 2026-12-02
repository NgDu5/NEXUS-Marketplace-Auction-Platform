import { useEffect, useState } from 'react';

/**
 * Cycles an active image index automatically every `intervalMs` when `length > 1`.
 * Resets the countdown whenever the active index changes (including manual selection).
 */
export function useImageCycle(length: number, intervalMs = 0) {
  const [rawIndex, setRawIndex] = useState(0);
  const index = length > 0 ? rawIndex % length : 0;

  useEffect(() => {
    if (intervalMs <= 0 || length <= 1) return;
    const timer = window.setTimeout(() => {
      setRawIndex((i) => (i + 1) % length);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [intervalMs, length, index]);

  return [index, setRawIndex] as const;
}
