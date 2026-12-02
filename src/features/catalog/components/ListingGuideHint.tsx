import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../../../shared/ui/Icon';

type HintPos = { top: number; left: number };

/** Circular "?" trigger beside the Seller Products title that reveals the "Cách Đăng bán & Đăng đấu giá" guide on hover or focus. */
export function ListingGuideHint() {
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
        aria-label="Cách Đăng bán & Đăng đấu giá"
        aria-describedby={pos ? tooltipId : undefined}
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        onClick={() => (pos ? close() : open())}
        data-testid="listing-guide-trigger"
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-[#D4B483]/45 bg-[#D4B483]/12 text-[13px] font-semibold text-[#DBC39C] transition-colors hover:border-[#D4B483] hover:bg-[#D4B483]/22 hover:text-[#F4F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4B483]"
      >
        ?
      </button>

      {pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            data-testid="listing-guide-tooltip"
            style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
            className="pointer-events-none fixed z-[100] w-[min(22.5rem,calc(100vw-24px))] rounded-2xl border border-[#D4B483]/35 bg-[#0E1310]/95 p-4 text-left shadow-[0_18px_46px_rgba(0,0,0,0.72)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 border-b border-[#D4B483]/15 pb-2.5">
              <Icon name="help" className="text-[18px] text-[#D4B483]" />
              <p className="font-label-lg text-label-lg font-semibold text-[#F4F5F1]">Cách Đăng bán &amp; Đăng đấu giá</p>
            </div>
            <div className="mt-3 space-y-2.5 font-body-sm text-body-sm text-on-surface-variant">
              <div>
                <p className="font-label-md text-label-md text-[#DBC39C]">1. Đăng bán (giá cố định)</p>
                <p className="mt-0.5 leading-relaxed">
                  Nhấn <strong>+ Đăng bán</strong>, nhập thông tin, giá niêm yết, tồn ban đầu và ảnh rồi lưu. Sau đó nhấn{' '}
                  <strong>Gửi duyệt</strong> tại danh sách để nhân viên kiểm duyệt trước khi mở bán.
                </p>
              </div>
              <div>
                <p className="font-label-md text-label-md text-[#DBC39C]">2. Đăng đấu giá (độc bản)</p>
                <p className="mt-0.5 leading-relaxed">
                  Nhấn <strong>Đăng đấu giá</strong>, điền đầy đủ thông tin theo danh mục, giá trị ước tính (kèm chứng từ nếu có) rồi lưu. Sau khi <strong>Gửi duyệt</strong> và được duyệt, vào mục <strong>Tạo phiên đấu giá</strong> để lên lịch phiên.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
