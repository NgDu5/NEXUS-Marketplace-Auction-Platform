import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

type HintPos = { top: number; left: number };

/** Circular "?" button matching the gold heading scale that reveals a viewport-safe guide popover on hover, focus, or click. */
export function GuideHint({
  title,
  label = title,
  triggerTestId,
  tooltipTestId,
  children,
}: {
  title: string;
  label?: string;
  triggerTestId?: string;
  tooltipTestId?: string;
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const tooltipId = useId();
  const [pos, setPos] = useState<HintPos | null>(null);

  const open = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const width = Math.min(360, vw - 24);
    const left = Math.max(12, Math.min(rect.left, vw - width - 12));
    setPos({ top: rect.bottom + 10, left });
  }, []);

  const close = useCallback(() => setPos(null), []);

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [pos, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-describedby={pos ? tooltipId : undefined}
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        onClick={() => (pos ? close() : open())}
        data-testid={triggerTestId}
        className="inline-flex size-8 sm:size-10 shrink-0 items-center justify-center rounded-full border border-[#D4B483]/45 bg-[#D4B483]/12 font-serif text-[20px] sm:text-[24px] font-bold italic leading-none text-[#D4B483] transition-colors hover:border-[#D4B483] hover:bg-[#D4B483]/22 hover:text-[#F4F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4B483]"
      >
        ?
      </button>

      {pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            data-testid={tooltipTestId}
            style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
            className="pointer-events-none fixed z-[100] w-[min(22.5rem,calc(100vw-24px))] rounded-2xl border border-[#D4B483]/35 bg-[#0E1310]/95 p-4 text-left shadow-[0_18px_46px_rgba(0,0,0,0.72)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 border-b border-[#D4B483]/15 pb-2.5">
              <Icon name="help" className="text-[18px] text-[#D4B483]" />
              <p className="font-label-lg text-label-lg font-semibold text-[#F4F5F1]">{title}</p>
            </div>
            <div className="mt-3 space-y-2.5 font-body-sm text-body-sm text-on-surface-variant">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
