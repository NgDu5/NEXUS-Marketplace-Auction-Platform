import type { Funds } from '../types';
import { BALANCE_HELP } from '../model';
import { BalanceToggle, MaskedMoney } from '../../../shared/ui/MaskedMoney';

const CARDS = [
  ['available', 'Khả dụng', 'text-primary'], ['pending', 'Đang chờ', ''], ['held', 'Đang giữ', ''], ['withdrawing', 'Đang rút', ''], ['withdrawn', 'Đã rút', ''],
] as const;

export function BalancesGrid({ funds }: { funds: Funds }) {
  return <section className="flex flex-col gap-2" aria-label="Số dư người bán" data-testid="balances">
    <div className="flex justify-end"><BalanceToggle /></div>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
    {CARDS.map(([key, label, tone]) => <div key={key} className={`rounded-xl p-4 flex flex-col gap-1 ${key === 'available' ? 'bg-primary/10 border border-primary/30' : 'bg-surface-container-low'}`}>
      <p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{label}</p>
      <p className={`font-headline-sm text-headline-sm tabular-nums ${tone}`} data-testid={'balance-' + key}><MaskedMoney value={funds[key]} /></p>
      <p className="font-label-sm text-label-sm text-outline">{BALANCE_HELP[key]}</p>
    </div>)}
    </div>
  </section>;
}

