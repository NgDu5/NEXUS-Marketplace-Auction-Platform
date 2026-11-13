import { withQuery } from '../../../shared/lib/router';
import { ORDER_FILTERS, countFor } from '../model';
import type { OrderListView, OrderSummary } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';

export function OrderFilterBar({ view, filter, base, text, setText, all, review }: {
  view: OrderListView; filter: string; base: string; text: string; setText: (text: string) => void; all: readonly OrderSummary[]; review: number;
}) {
  return (
    <div className="rounded-xl bg-surface-container-low p-2 mb-6 flex flex-col lg:flex-row lg:items-center gap-2">
      <div className="flex gap-1 overflow-x-auto pb-1 lg:pb-0 no-scrollbar" role="tablist" aria-label="Lọc trạng thái">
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
              className={`px-3 h-9 rounded-lg whitespace-nowrap font-label-md text-label-md transition-colors ${
                active
                  ? 'bg-primary/15 text-primary border border-primary/30 font-medium shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60'
              }`}
            >
              {label} ({n})
            </button>
          );
        })}
      </div>
      <div className="relative lg:ml-auto lg:w-72">
        <label className="block relative">
          <span className="sr-only">Tìm kiếm đơn hàng</span>
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px] pointer-events-none" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Tìm mã đơn, tên sản phẩm, SKU…"
            aria-label="Tìm kiếm đơn hàng"
            className="w-full h-9 pl-9 pr-8 rounded-lg bg-surface-container font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>
        {text && (
          <button
            type="button"
            onClick={() => setText('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-0.5 rounded focus:outline-none"
            aria-label="Xóa tìm kiếm"
            title="Xóa tìm kiếm"
          >
            <Icon name="close" className="text-[16px]" />
          </button>
        )}
      </div>
    </div>
  );
}
