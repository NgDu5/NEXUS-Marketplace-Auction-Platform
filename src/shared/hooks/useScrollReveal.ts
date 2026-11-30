import { useEffect, useRef, useState } from 'react';

/**
 * Section entrance: fade-up once, when the section first enters the viewport.
 * Never replays on scroll back up, so scrolling stays quiet.
 * Includes a safety fallback so important content is never hidden indefinitely.
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setShown(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShown(true);
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    // Safety fallback: never leave a section permanently invisible if IO misses an edge viewport.
    const fallback = setTimeout(() => setShown(true), 2400);
    return () => {
      io.disconnect();
      clearTimeout(fallback);
    };
  }, [shown]);

  return { ref, shown };
}
