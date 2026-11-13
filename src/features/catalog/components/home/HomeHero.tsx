import { useEffect, useRef } from 'react';
import { SylvaHero } from '@designcodeio/threeui';

export function HomeHero() {
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let lastWheel = 0;
    const handleMsg = (e: MessageEvent) => {
      if (e.data?.type === 'NEXUS_NAV' && e.data?.path) {
        window.location.hash = '/' + e.data.path;
      } else if (e.data?.type === 'NEXUS_SCROLL') {
        const targetId = e.data.target || 'spotlight-lot';
        if (targetId === 'hero-stage') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const heroEl = document.getElementById('hero-stage');
          const targetY = heroEl ? heroEl.offsetHeight : window.innerHeight;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastWheel < 800) return;
      if (e.deltaY > 15) {
        lastWheel = now;
        const heroEl = document.getElementById('hero-stage');
        const targetY = heroEl ? heroEl.offsetHeight : window.innerHeight;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else if (e.deltaY < -15) {
        lastWheel = now;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('message', handleMsg);
    const stage = stageRef.current;
    if (stage) {
      stage.addEventListener('wheel', handleWheel, { passive: true });
      const iframe = stage.querySelector('iframe');
      if (iframe && !iframe.src.includes('v=flora2')) {
        iframe.src = '/landing-pages/inner-green-3d.html?v=flora2';
      }
    }

    return () => {
      window.removeEventListener('message', handleMsg);
      if (stage) stage.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      id="hero-stage"
      className="relative w-full h-screen h-[100dvh] overflow-hidden m-0 p-0"
      aria-label="3D Living World Hero"
    >
      <SylvaHero style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, border: 0 }} />

      {/* Subtle bottom mist to blend smoothly with page background */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[#252822] to-transparent z-20"
        aria-hidden="true"
      />
    </section>
  );
}
