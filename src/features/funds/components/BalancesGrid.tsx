import type { Funds } from '../types';
import { BALANCE_HELP } from '../model';
import { vnd } from '../../../shared/lib/format';

const CARDS = [
  ['available', 'Khả dụng', 'text-primary'], ['pending', 'Đang chờ', ''], ['held', 'Đang giữ', ''], ['withdrawing', 'Đang rút', ''], ['withdrawn', 'Đã rút', ''],
] as const;

export function BalancesGrid({ funds }: { funds: Funds }) {
  return <section className="grid grid-cols-2 lg:grid-cols-5 gap-3" aria-label="Số dư người bán" data-testid="balances">
    {CARDS.map(([key, label, tone]) => <div key={key} className={`rounded-xl p-4 flex flex-col gap-1 ${key === 'available' ? 'bg-primary/10 border border-primary/30' : 'bg-surface-container-low'}`}>
      <p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{label}</p>
      <p className={`font-headline-sm text-headline-sm tabular-nums ${tone}`} data-testid={'balance-' + key}>{vnd(funds[key])}</p>
      <p className="font-label-sm text-label-sm text-outline">{BALANCE_HELP[key]}</p>
    </div>)}
  </section>;
}
