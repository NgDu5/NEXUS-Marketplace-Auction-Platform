import type { Movement } from '../types';
import { time } from '../../../shared/lib/format';
import { labels } from '../../../shared/lib/labels';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function LedgerLog({ movements, pending, error }: { movements: readonly Movement[]; pending: boolean; error: Error | null }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><Icon name="grid_view" className="text-primary" />Nhật ký sổ cái bất biến</h2>
      <QueryState pending={pending} error={error} empty={!movements.length}><ul className="flex flex-col gap-3">{movements.map((m) => <li key={m.id} className="rounded-lg bg-surface-container p-4 grid grid-cols-1 md:grid-cols-12 gap-2 items-center" data-kind={m.kind}><div className="md:col-span-5 flex items-center gap-3"><span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-container-highest text-secondary">{m.id.slice(0, 6)}</span><span className="font-label-lg text-label-lg">{m.kind}</span><span className="font-label-sm text-label-sm text-on-surface-variant">{labels[m.kind]}</span></div><p className="md:col-span-4 font-body-sm text-body-sm text-on-surface-variant">Δ thực có <span className={m.delta_on_hand < 0 ? 'text-error' : 'text-tertiary'}>{m.delta_on_hand}</span> · Δ giữ <span className="text-secondary">{m.delta_reserved}</span> — {m.reason}</p><p className="md:col-span-3 md:text-right font-mono text-[11px] text-outline">{time(m.occurred_at)} · {m.by_user ? 'Người bán' : 'Hệ thống'}</p></li>)}</ul></QueryState></section>
  );
}
