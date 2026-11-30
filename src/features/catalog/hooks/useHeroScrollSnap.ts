import { useCallback, useEffect, useRef } from 'react';

interface SnapOptions {
  heroId?: string;
  nextSectionId?: string;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Two-way smooth scroll snapping exclusively at the boundary between the locked 100dvh Hero
 * and the top of the next section (`#auction-floor`). Beyond the top of section 2, scrolling
 * remains completely free.
 */
export function useHeroScrollSnap({ heroId = 'hero-stage', nextSectionId = 'auction-floor' }: SnapOptions = {}) {
  const lockedRef = useRef(false);
  const unlockTimerRef = useRef<number | undefined>(undefined);
  const lastScrollYRef = useRef(0);
  const enteredZoneFromBelowAtRef = useRef(0);

  const getFloorTop = useCallback(() => {
    const nextEl = document.getElementById(nextSectionId);
    const heroEl = document.getElementById(heroId);
    if (!nextEl || !heroEl) return null;
    return nextEl.offsetTop > 0 ? nextEl.offsetTop : heroEl.offsetHeight;
  }, [heroId, nextSectionId]);

  const snapTo = useCallback((targetTop: number) => {
    const reduced = prefersReducedMotion();
    lockedRef.current = true;
    window.clearTimeout(unlockTimerRef.current);

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: reduced ? 'auto' : 'smooth',
    });

    unlockTimerRef.current = window.setTimeout(
      () => {
        lockedRef.current = false;
      },
      reduced ? 120 : 680,
    );
  }, []);

  const snapToNextSection = useCallback(() => {
    const floorTop = getFloorTop();
    if (floorTop !== null) {
      snapTo(floorTop);
    } else {
      document.getElementById(nextSectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [getFloorTop, nextSectionId, snapTo]);

  useEffect(() => {
    let touchStartY: number | null = null;
    let touchStartScrollY = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const floorTop = getFloorTop();
      if (floorTop !== null) {
        const wasBelowZone = lastScrollYRef.current > floorTop + 80;
        const inZone = y >= floorTop - 24 && y <= floorTop + 80;
        if (wasBelowZone && inZone) {
          enteredZoneFromBelowAtRef.current = Date.now();
        }
      }
      lastScrollYRef.current = y;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      if (lockedRef.current) {
        e.preventDefault();
        return;
      }

      const floorTop = getFloorTop();
      if (!floorTop || floorTop <= 0) return;

      const y = window.scrollY;

      // Zone 1: Inside Hero -> gentle scroll down snaps cleanly to Section 2 top
      if (y < floorTop - 24) {
        if (e.deltaY > 8) {
          e.preventDefault();
          snapTo(floorTop);
        } else if (e.deltaY < -8 && y > 0) {
          e.preventDefault();
          snapTo(0);
        }
        return;
      }

      // Zone 2: Top of Section 2 -> gentle scroll up snaps cleanly back to Hero (100dvh lock)
      if (y <= floorTop + 72 && e.deltaY < -10) {
        // Brief grace period if arriving via fast upward momentum from deep below
        if (Date.now() - enteredZoneFromBelowAtRef.current < 220) return;
        e.preventDefault();
        snapTo(0);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchStartScrollY = window.scrollY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartY === null || e.changedTouches.length === 0) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      touchStartY = null;

      if (lockedRef.current) return;
      const floorTop = getFloorTop();
      if (!floorTop || floorTop <= 0) return;

      if (touchStartScrollY < floorTop - 24 && deltaY > 28) {
        snapTo(floorTop);
      } else if (touchStartScrollY >= floorTop - 24 && touchStartScrollY <= floorTop + 72 && deltaY < -28) {
        snapTo(0);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.clearTimeout(unlockTimerRef.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [getFloorTop, snapTo]);

  return { snapToNextSection };
}
