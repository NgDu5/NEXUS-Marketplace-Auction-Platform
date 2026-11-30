import { createElement, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type TooltipPlacement = {
  top: number;
  left?: number;
  right?: number;
  centerTransform: boolean;
  above: boolean;
};

/**
 * Single-line truncating text primitive (`truncate` / `text-overflow: ellipsis`)
 * with an accessible floating Dark-Glass + Champagne Gold tooltip when the rendered
 * string overflows its container.
 */
export function TruncatedText({
  text,
  children,
  className = '',
  as = 'span',
}: {
  /** Full canonical string displayed inside the hover tooltip. */
  text: string;
  /** Optional rich inline markup preserving highlights inside the single-line clamp. */
  children?: ReactNode;
  className?: string;
  as?: 'span' | 'p' | 'div';
}) {
  const ref = useRef<HTMLElement | null>(null);
  const tooltipId = useId();
  const [pos, setPos] = useState<TooltipPlacement | null>(null);

  const openIfTruncated = useCallback(() => {
    const el = ref.current;
    if (!el || !text.trim()) return;
    if (el.scrollWidth <= el.clientWidth + 1) return;

    const rect = el.getBoundingClientRect();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const midX = rect.left + rect.width / 2;
    const above = rect.top >= 68;
    const top = above ? rect.top - 8 : rect.bottom + 8;

    if (midX > vw - 180) {
      setPos({
        top,
        right: Math.max(12, vw - rect.right),
        centerTransform: false,
        above,
      });
      return;
    }

    if (midX < 180) {
      setPos({
        top,
        left: Math.max(12, rect.left),
        centerTransform: false,
        above,
      });
      return;
    }

    setPos({
      top,
      left: midX,
      centerTransform: true,
      above,
    });
  }, [text]);

  const close = useCallback(() => setPos(null), []);

  useEffect(() => {
    if (!pos) return;
    const dismiss = () => setPos(null);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [pos]);

  const transformX = pos?.centerTransform ? '-50%' : '0';
  const transformY = pos?.above ? '-100%' : '0';

  return (
    <>
      {createElement(
        as,
        {
          ref,
          onMouseEnter: openIfTruncated,
          onMouseLeave: close,
          onFocus: openIfTruncated,
          onBlur: close,
          'aria-describedby': pos ? tooltipId : undefined,
          className: `block max-w-full truncate leading-snug ${className}`,
        },
        children ?? text,
      )}

      {pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{
              top: `${pos.top}px`,
              left: pos.left !== undefined ? `${pos.left}px` : undefined,
              right: pos.right !== undefined ? `${pos.right}px` : undefined,
              transform: `translate(${transformX}, ${transformY})`,
            }}
            className="pointer-events-none fixed z-[100] max-w-[min(24rem,calc(100vw-24px))] break-words rounded-xl border border-[#D4B483]/35 bg-[#0E1310]/92 px-3 py-1.5 text-left text-[11.5px] font-medium leading-snug text-[#F4F5F1] shadow-[0_14px_34px_rgba(0,0,0,0.68)] backdrop-blur-md"
          >
            {text}
          </div>,
          document.body,
        )}
    </>
  );
}
