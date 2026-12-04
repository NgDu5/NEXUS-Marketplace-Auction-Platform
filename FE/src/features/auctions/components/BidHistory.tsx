import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { AuctionDetail, BidLine } from '../types';
import { relativeTime, shortTime, time, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

type TooltipState = {
  key: string;
  label: string;
  amount: string;
  rel: string;
  exact: string;
  top: number;
  right: number;
};

function shortBidderName(label: string) {
  const chars = Array.from(label.trim());
  return chars.length > 3 ? `${chars.slice(0, 3).join('')}...` : chars.join('');
}

function avatarInitials(label: string, mine: boolean) {
  if (mine) return 'B';
  const words = label.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${Array.from(words[0])[0] ?? ''}${Array.from(words[1])[0] ?? ''}`.toUpperCase();
  }
  const chars = Array.from(label.trim());
  return chars.slice(0, 2).join('').toUpperCase() || '?';
}

function GoldenCrown({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 16"
      aria-hidden="true"
      data-testid="top1-crown"
      className={`h-3.5 w-4 text-[#EBD5B3] nx-crown-float ${className}`}
    >
      <path
        fill="currentColor"
        d="M2 13.5 1 4.5l4.6 3.6L10 2l4.4 6.1L19 4.5l-1 9H2Zm1.4 1.5h13.2a.75.75 0 0 0 0-1.5H3.4a.75.75 0 0 0 0 1.5Z"
      />
    </svg>
  );
}

/**
 * Live Bid Log rendered either as the docked glassmorphic overlay drawer on the right edge
 * of the Auction artwork (`variant="overlay"`) or inline standalone panel (`variant="inline"`).
 */
export function BidHistory({
  a,
  bids,
  variant = 'inline',
}: {
  a: AuctionDetail;
  bids: readonly BidLine[];
  variant?: 'overlay' | 'inline';
}) {
  const isOverlay = variant === 'overlay';
  const [expanded, setExpanded] = useState(!isOverlay);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOverlay || !expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOverlay, expanded]);

  useEffect(() => {
    if (!tooltip) return;
    const clear = () => setTooltip(null);
    window.addEventListener('scroll', clear, true);
    window.addEventListener('resize', clear);
    return () => {
      window.removeEventListener('scroll', clear, true);
      window.removeEventListener('resize', clear);
    };
  }, [tooltip]);

  const showItemTooltip = (el: HTMLElement, entry: Omit<TooltipState, 'top' | 'right'>) => {
    const rect = el.getBoundingClientRect();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const right = Math.max(12, vw - rect.left + 10);
    const top = Math.max(12, rect.top + rect.height / 2);
    setTooltip({ ...entry, top, right });
  };

  if (isOverlay && !expanded) {
    return (
      <>
        <aside
          ref={drawerRef}
          data-testid="bid-history"
          aria-label="Nhật ký trả giá trực tiếp"
          className="absolute inset-y-0 right-0 z-20 flex w-[74px] flex-col overflow-hidden border-l border-[#D4B483]/35 bg-[rgba(15,20,16,0.72)] backdrop-blur-[12px] transition-[width] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <div className="flex flex-col items-center pt-2.5 pb-1.5 border-b border-[#D4B483]/15">
            <button
              type="button"
              onClick={() => {
                setTooltip(null);
                setExpanded(true);
              }}
              aria-expanded={false}
              aria-label="Mở nhật ký trả giá trực tiếp"
              data-testid="bid-drawer-toggle"
              className="inline-flex size-8 items-center justify-center rounded-full border border-[#D4B483]/35 bg-white/[0.04] text-[#D4B483] transition-colors hover:border-[#D4B483] hover:bg-[#D4B483]/15 hover:text-[#F4F5F1] focus-visible:outline-2 focus-visible:outline-[#D4B483]"
            >
              <Icon name="chevron_left" className="text-[18px]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar px-1.5 py-2 flex flex-col gap-1.5" data-testid="bid-drawer-collapsed-list">
            {bids.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  setTooltip(null);
                  setExpanded(true);
                }}
                onMouseEnter={(e) =>
                  showItemTooltip(e.currentTarget, {
                    key: 'opening',
                    label: 'Hệ thống mở phiên',
                    amount: vnd(a.starting_price),
                    rel: relativeTime(a.starts_at, a.server_time),
                    exact: shortTime(a.starts_at),
                  })
                }
                onMouseLeave={() => setTooltip(null)}
                onFocus={(e) =>
                  showItemTooltip(e.currentTarget, {
                    key: 'opening',
                    label: 'Hệ thống mở phiên',
                    amount: vnd(a.starting_price),
                    rel: relativeTime(a.starts_at, a.server_time),
                    exact: shortTime(a.starts_at),
                  })
                }
                onBlur={() => setTooltip(null)}
                title={`Hệ thống mở phiên — ${vnd(a.starting_price)}`}
                className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-1 py-1.5 text-center transition-colors hover:border-[#D4B483]/40 focus-visible:outline-2 focus-visible:outline-[#D4B483]"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-outline">
                  <Icon name="flag" className="text-[15px]" />
                </span>
                <span className="w-full truncate font-label-sm text-[11px] text-on-surface-variant">{shortBidderName('Hệ thống')}</span>
              </button>
            ) : (
              bids.map((b, n) => {
                const isTop1 = n === 0;
                const fullName = b.mine ? `${b.bidder_label} (Bạn)` : b.bidder_label;
                const shortName = shortBidderName(b.mine ? 'Bạn' : b.bidder_label);
                const rel = relativeTime(b.accepted_at, a.server_time);
                const exact = shortTime(b.accepted_at);
                const itemKey = String(b.sequence_number);
                return (
                  <button
                    key={b.sequence_number}
                    type="button"
                    data-testid={isTop1 ? 'bid-collapsed-top1' : 'bid-collapsed-item'}
                    onClick={() => {
                      setTooltip(null);
                      setExpanded(true);
                    }}
                    onMouseEnter={(e) => showItemTooltip(e.currentTarget, { key: itemKey, label: fullName, amount: vnd(b.amount), rel, exact })}
                    onMouseLeave={() => setTooltip(null)}
                    onFocus={(e) => showItemTooltip(e.currentTarget, { key: itemKey, label: fullName, amount: vnd(b.amount), rel, exact })}
                    onBlur={() => setTooltip(null)}
                    title={`${fullName} — ${vnd(b.amount)} (${rel} · ${exact})`}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#D4B483] ${
                      isTop1
                        ? 'border-[#D4B483]/75 bg-[#D4B483]/15 shadow-[0_0_14px_rgba(212,180,131,0.18)]'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span
                      className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tracking-tight ${
                        isTop1
                          ? 'border-[#D4B483] bg-[#D4B483]/25 text-[#F4F5F1]'
                          : 'border-white/20 bg-white/[0.08] text-on-surface-variant'
                      }`}
                    >
                      {avatarInitials(b.bidder_label, b.mine)}
                      {isTop1 && <GoldenCrown className="absolute -top-2 -right-1.5" />}
                    </span>
                    <span className={`w-full truncate font-label-sm text-[11px] ${isTop1 ? 'font-semibold text-[#EBD5B3]' : 'text-on-surface-variant'}`}>
                      {shortName}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {tooltip &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              role="tooltip"
              data-testid="bid-drawer-item-tooltip"
              style={{ top: `${tooltip.top}px`, right: `${tooltip.right}px`, transform: 'translateY(-50%)' }}
              className="pointer-events-none fixed z-[100] min-w-[190px] max-w-[260px] rounded-xl border border-[#D4B483]/40 bg-[#0E1310]/95 px-3 py-2.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.75)] backdrop-blur-xl"
            >
              <p className="font-label-md text-label-md font-semibold text-[#F4F5F1] truncate">{tooltip.label}</p>
              <p className="mt-0.5 font-headline-sm text-sm font-bold text-[#D4B483] tabular-nums">{tooltip.amount}</p>
              <p className="mt-0.5 font-label-sm text-[11px] text-outline">
                {tooltip.rel} · <span className="font-mono">{tooltip.exact}</span>
              </p>
            </div>,
            document.body,
          )}
      </>
    );
  }

  return (
    <section
      ref={drawerRef}
      data-testid="bid-history"
      aria-label="Nhật ký trả giá trực tiếp"
      className={
        isOverlay
          ? 'absolute inset-y-0 right-0 z-20 flex w-[min(100%,26.5rem)] flex-col overflow-hidden border-l border-[#D4B483]/40 bg-[rgba(15,20,16,0.88)] backdrop-blur-[12px] shadow-[-18px_0_44px_rgba(0,0,0,0.72)] transition-[width] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          : 'rounded-xl bg-surface-container-low p-5 flex flex-col'
      }
    >
      <div className={isOverlay ? 'flex items-center justify-between gap-2 border-b border-[#D4B483]/20 px-4 py-3' : 'flex items-center justify-between mb-3'}>
        <h2 className="font-headline-sm text-headline-sm flex items-center gap-2 text-[#F4F5F1]">
          <Icon name="format_list_bulleted" className="text-[#D4B483]" />
          Nhật ký trả giá trực tiếp
        </h2>
        <div className="flex items-center gap-2">
          <span className="nx-chip text-[11px] border-[#D4B483]/25 bg-[#D4B483]/10 text-[#EBD5B3] tabular-nums">{bids.length} lượt</span>
          {isOverlay && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-expanded={true}
              aria-label="Thu gọn nhật ký trả giá trực tiếp"
              data-testid="bid-drawer-toggle"
              className="inline-flex size-8 items-center justify-center rounded-full border border-[#D4B483]/35 bg-white/[0.05] text-[#D4B483] transition-colors hover:border-[#D4B483] hover:bg-[#D4B483]/15 hover:text-[#F4F5F1] focus-visible:outline-2 focus-visible:outline-[#D4B483]"
            >
              <Icon name="chevron_right" className="text-[18px]" />
            </button>
          )}
        </div>
      </div>

      <div className={isOverlay ? 'flex-1 overflow-y-auto px-3.5 py-2.5 flex flex-col gap-2' : 'flex flex-col gap-2'}>
        {bids.map((b, n) => {
          const isTop1 = n === 0;
          return (
            <div
              key={b.sequence_number}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                isTop1
                  ? 'border-[#D4B483]/50 bg-[#D4B483]/12 shadow-[inset_0_1px_0_rgba(235,213,179,0.16)]'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    isTop1
                      ? 'border-[#D4B483] bg-[#D4B483]/25 text-[#F4F5F1]'
                      : 'border-white/20 bg-white/[0.08] text-on-surface-variant'
                  }`}
                >
                  {avatarInitials(b.bidder_label, b.mine)}
                  {isTop1 && <GoldenCrown className="absolute -top-2 -right-1.5" />}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {b.mine ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 font-semibold text-label-sm">
                        <Icon name="person" className="text-[14px]" />
                        Bạn
                      </span>
                    ) : (
                      <span className="text-on-surface font-medium truncate">{b.bidder_label}</span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                    <span className="text-on-surface-variant font-medium">{relativeTime(b.accepted_at, a.server_time)}</span>
                    <span className="text-outline">·</span>
                    <span className="font-mono text-outline" title={time(b.accepted_at)}>
                      {shortTime(b.accepted_at)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 gap-1">
                <span className={isTop1 ? 'text-[#D4B483] font-bold text-base tabular-nums' : 'text-on-surface font-medium text-sm tabular-nums'}>
                  {vnd(b.amount)}
                </span>
                {isTop1 ? (
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="nx-chip inline-flex items-center gap-1 bg-primary/20 text-primary border border-primary/40 font-semibold text-[11px] py-0.5 px-2">
                      <Icon name="workspace_premium" className="text-[14px]" />
                      {a.status === 'WON' ? 'Thắng phiên' : 'Top 1 dẫn đầu'}
                    </span>
                    <span className="font-label-sm text-[10px] text-primary/80 uppercase tracking-wider">Top 1 cao nhất</span>
                  </div>
                ) : (
                  <span className="font-label-sm text-label-sm text-outline">Bị vượt</span>
                )}
              </div>
            </div>
          );
        })}

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 opacity-80">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-outline">
              <Icon name="flag" className="text-[16px]" />
            </span>
            <div className="min-w-0">
              <p className="italic text-on-surface-variant text-sm">Hệ thống mở phiên</p>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-on-surface-variant">{relativeTime(a.starts_at, a.server_time)}</span>
                <span className="text-outline">·</span>
                <span className="font-mono text-outline">{shortTime(a.starts_at)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className="tabular-nums text-on-surface-variant text-sm font-medium">{vnd(a.starting_price)}</span>
            <span className="font-label-sm text-[11px] text-outline">Khởi điểm</span>
          </div>
        </div>
      </div>

      <div className={isOverlay ? 'border-t border-[#D4B483]/20 px-4 py-2.5 flex flex-wrap justify-between gap-2 font-label-sm text-label-sm text-outline' : 'mt-3 flex justify-between font-label-sm text-label-sm text-outline'}>
        <span>Tổng cộng {bids.length} lượt trả giá</span>
        <span>Bước giá: {vnd(a.bid_increment)} / bước</span>
      </div>
    </section>
  );
}
