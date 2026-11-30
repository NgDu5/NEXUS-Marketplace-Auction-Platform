import type { Adjustment } from '../hooks/useAdjustment';
import { Icon } from '../../../shared/ui/Icon';

/** What the stock will be after the entry, in plain words: before, change, after, held, and whether the shop can still sell. */
export function LedgerInvariant({ preview }: { preview: Adjustment['preview'] }) {
  const { O, R, delta, O2, A2, blocked } = preview;
  const row = (label: string, value: React.ReactNode, tone = '') => <div className="flex items-baseline justify-between gap-4 py-2.5 border-b border-outline-variant/20 last:border-0"><dt className="text-on-surface-variant">{label}</dt><dd className={`font-headline-sm text-headline-sm tabular-nums ${tone}`}>{value}</dd></div>;
  return (
    <section className="xl:col-span-8 xl:row-start-2 rounded-xl bg-surface-container-low p-6" aria-label="Dự kiến nếu ghi điều chỉnh">
      <h2 className="font-headline-md text-headline-md flex items-center gap-2 mb-3"><Icon name="balance" className="text-primary" />Dự kiến nếu ghi điều chỉnh</h2>
      <dl className="font-body-md text-body-md">
        {row('Tồn thực tế hiện tại', O)}
        {row('Thay đổi', `${delta > 0 ? '+' : ''}${delta}`, delta < 0 ? 'text-error' : 'text-tertiary')}
        {row('Tồn thực tế dự kiến', O2)}
        {row('Đang giữ cho đơn và phiên đấu giá', R, 'text-secondary')}
        {row('Còn bán được', A2, A2 < 0 ? 'text-error' : 'text-tertiary')}
      </dl>
      <p className={`mt-3 flex items-center gap-1.5 font-label-lg text-label-lg ${blocked ? 'text-error' : 'text-tertiary'}`}><Icon name={blocked ? 'block' : 'check_circle'} className="text-[18px]" />{blocked ? 'Chưa thể ghi: tồn thực tế không được thấp hơn số đang giữ.' : 'Có thể ghi điều chỉnh này.'}</p>
    </section>
  );
}
