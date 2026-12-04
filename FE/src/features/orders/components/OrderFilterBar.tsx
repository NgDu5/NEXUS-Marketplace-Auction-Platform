import { withQuery } from '../../../shared/lib/router';
import { ORDER_FILTERS, countFor } from '../model';
import type { OrderListView, OrderSummary } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';

export function OrderFilterBar({
  view,
  filter,
  base,
  text,
  setText,
  all,
  review,
}: {
  view: OrderListView;
  filter: string;
  base: string;
  text: string;
  setText: (text: string) => void;
  all: readonly OrderSummary[];
  review: number;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#D4B483]/15 bg-[#141A17]/85 p-3 backdrop-blur-md">
      {/* Row 1: Search bar cleanly separated so tabs never collide with input text */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <label className="relative block">
            <span className="sr-only">Tìm kiếm đơn hàng</span>
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#D4B483]/75"
            />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tìm mã đơn, tên sản phẩm, SKU…"
              aria-label="Tìm kiếm đơn hàng"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0B0F0D]/75 pl-9 pr-8 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:border-[#D4B483] focus:outline-none"
            />
          </label>
          {text && (
            <button
              type="button"
              onClick={() => setText('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-outline hover:text-on-surface focus:outline-none"
              aria-label="Xóa tìm kiếm"
              title="Xóa tìm kiếm"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          )}
        </div>
        <span className="text-[11px] text-white/45">
          Tổng <strong className="tabular-nums text-white/80">{all.length}</strong> đơn hàng
        </span>
      </div>

      {/* Row 2: Full-width scrollable filter tabs without clipping */}
      <div
        className="flex w-full items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] pt-2.5 pb-1 pr-2 no-scrollbar"
        role="tablist"
        aria-label="Lọc trạng thái"
      >
        {ORDER_FILTERS.filter(([k]) => k !== 'REVIEW' || view !== 'buy').map(([k, label, st]) => {
          const n = countFor(all, k, st, review);
          const active = filter === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => go(withQuery(base, { status: k === 'all' ? undefined : k, q: text || undefined }))}
              className={`h-9 shrink-0 whitespace-nowrap rounded-lg px-3.5 font-label-md text-label-md transition-colors ${
                active
                  ? 'border border-[#D4B483]/45 bg-[#D4B483]/18 font-semibold text-[#DBC39C] shadow-sm'
                  : 'border border-transparent text-on-surface-variant hover:bg-white/[0.05] hover:text-on-surface'
              }`}
            >
              {label} ({n})
            </button>
          );
        })}
      </div>
    </div>
  );
}
