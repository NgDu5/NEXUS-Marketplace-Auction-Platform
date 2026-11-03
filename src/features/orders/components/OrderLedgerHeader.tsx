import type { OrderListView } from '../types';
import { vnd } from '../../../shared/lib/format';

export function OrderLedgerHeader({ view, title, totalValue, awaiting, review }: { view: OrderListView; title: string; totalValue: bigint; awaiting: number; review: number }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6 md:p-8 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7"><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface mt-2">{title}</h1></div>
      <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-surface-container-lowest p-4">
        <div className="col-span-2 sm:col-span-1 min-w-0"><p className="font-label-sm text-label-sm uppercase text-outline">Tổng giá trị đơn</p><p className="font-headline-sm text-headline-sm text-primary tabular-nums whitespace-nowrap">{vnd(totalValue)}</p></div>
        <div><p className="font-label-sm text-label-sm uppercase text-outline">Chờ thanh toán</p><p className="font-headline-sm text-headline-sm text-primary">{awaiting} đơn</p></div>
        {view !== 'buy' && <div><p className="font-label-sm text-label-sm uppercase text-outline">Cần đối soát</p><p className={`font-headline-sm text-headline-sm ${review ? 'text-error' : 'text-tertiary'}`}>{review}</p></div>}
      </div>
    </section>
  );
}
