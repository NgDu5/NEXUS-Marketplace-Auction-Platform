import { useEffect, useRef, useState } from 'react';

/**
 * Draws an SVG once when it first enters the viewport (stroke-dasharray / stroke-dashoffset, see motion.css).
 * The animation never replays on scroll back up. State is only set from the observer callback.
 */
export function useDrawnOnce<T extends SVGElement>() {
  const ref = useRef<T>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || drawn) return;
    if (typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setDrawn(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setDrawn(true);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [drawn]);
  return { ref, drawn };
}
