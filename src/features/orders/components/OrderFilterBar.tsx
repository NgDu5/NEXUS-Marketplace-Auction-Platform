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
      <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Lọc trạng thái">{ORDER_FILTERS.filter(([k]) => k !== 'REVIEW' || view !== 'buy').map(([k, label, st]) => { const n = countFor(all, k, st, review); return <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => go(withQuery(base, { status: k === 'all' ? undefined : k, q: text || undefined }))} className={`px-3 h-9 rounded-lg whitespace-nowrap font-label-md text-label-md ${filter === k ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>{label} ({n})</button>; })}</div>
      <label className="relative lg:ml-auto lg:w-72"><span className="sr-only">Tìm đơn</span><Icon name="filter_alt" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mã đơn, tên hiện vật, SKU…" className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-container font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary" /></label>
    </div>
  );
}
