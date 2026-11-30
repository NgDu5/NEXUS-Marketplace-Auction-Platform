import { useEffect, useState } from 'react';

const SLIDE_INTERVAL_MS = 5000;
const FADE_DURATION_MS = 750;

export function AuthVisualPanel({
  title = 'Những tuyệt tác di sản, chờ đón một chủ nhân.',
  quote = 'Khám phá đồ sưu tập, xem thông tin hiện vật và theo dõi những phiên đấu giá bạn quan tâm.',
  images = [
    '/assets/living-vault/auth-login-1.jpg',
    '/assets/living-vault/auth-login-2.jpg',
    '/assets/living-vault/auth-login-3.jpg',
  ],
  image,
}: {
  title?: string;
  quote?: string;
  images?: readonly string[];
  image?: string;
}) {
  const slides = images.length > 0 ? images : image ? [image] : ['/assets/living-vault/auth-login-1.jpg'];
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(-1);
  const [manualTick, setManualTick] = useState(0);

  const currentIdx = activeIdx % slides.length;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setPrevIdx(currentIdx);
      setActiveIdx((currentIdx + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [currentIdx, manualTick, slides.length]);

  useEffect(() => {
    if (prevIdx < 0) return;
    const clearTimer = window.setTimeout(() => setPrevIdx(-1), FADE_DURATION_MS);
    return () => window.clearTimeout(clearTimer);
  }, [prevIdx]);

  const selectSlide = (idx: number) => {
    if (idx === currentIdx) {
      setManualTick((t) => t + 1);
      return;
    }
    setPrevIdx(currentIdx);
    setActiveIdx(idx);
    setManualTick((t) => t + 1);
  };

  return (
    <div
      data-testid="auth-visual-panel"
      className="relative flex h-full min-h-[520px] w-full flex-col justify-end overflow-hidden rounded-[28px] border border-white/10 p-8 shadow-2xl sm:p-10"
    >
      {/* Layered Cross-fade + gentle Ken Burns Slideshow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {slides.map((src, idx) => {
          const isCurrent = idx === currentIdx;
          const isLeaving = idx === prevIdx;
          return (
            <div
              key={src}
              data-testid={`auth-slide-${idx}`}
              data-active={isCurrent ? 'true' : 'false'}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isCurrent ? 'z-[1] opacity-100' : 'z-0 opacity-0'
              }`}
            >
              <img
                src={src}
                alt=""
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`h-full w-full object-cover object-center ${
                  isCurrent || isLeaving ? 'nx-ken-burns' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom contrast veil keeping top artwork bright and lower typography crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'linear-gradient(to top, rgba(11, 15, 13, 0.92) 0%, rgba(11, 15, 13, 0.3) 50%, transparent 100%)',
        }}
      />

      {/* Bottom Editorial Quote & Interactive Indicator Dots */}
      <div className="relative z-10 space-y-4">
        <h3 className="font-serif text-2xl font-normal leading-snug tracking-tight text-[#f4f5f1] sm:text-3xl lg:text-4xl">
          {title}
        </h3>
        <p className="max-w-md text-xs font-light leading-relaxed text-white/75 sm:text-sm">
          {quote}
        </p>

        <div className="flex items-center justify-between border-t border-white/12 pt-3">
          <div className="flex items-center gap-2" role="tablist" aria-label="Chọn ảnh minh họa">
            {slides.map((_, idx) => {
              const selected = idx === currentIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Xem ảnh minh họa ${idx + 1} trên ${slides.length}`}
                  onClick={() => selectSlide(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B483]/70 ${
                    selected
                      ? 'w-7 bg-[#D4B483] shadow-[0_0_10px_rgba(212,180,131,0.5)]'
                      : 'w-2.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              );
            })}
          </div>
          <span className="font-serif text-[11px] italic text-white/50">
            NEXUS · Đồ cổ và đồ sưu tập
          </span>
        </div>
      </div>
    </div>
  );
}
