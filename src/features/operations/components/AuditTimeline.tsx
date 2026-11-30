import type { AuditEntry } from '../types';
import { time } from '../../../shared/lib/format';
import { actionLabels } from '../../../shared/lib/labels';
import { AuditChangePanel } from './AuditChangePanel';

export function AuditTimeline({ list, selected, onPick }: { list: readonly AuditEntry[]; selected: AuditEntry | undefined; onPick: (id: string) => void }) {
  return <section className="xl:col-span-7 min-w-0" aria-label="Dòng thời gian kiểm toán">
    <h2 className="font-headline-md text-headline-md mb-2">Dòng thời gian</h2>
    <ul className="divide-y divide-outline-variant/40 rounded-xl bg-surface-container-low">
      {list.map((entry) => {
        const active = entry.id === selected?.id;
        return <li key={entry.id} className="min-w-0">
          <button type="button" aria-pressed={active} onClick={() => onPick(entry.id)}
            className={`w-full text-left break-words p-4 ${active ? 'bg-surface-container-high' : 'hover:bg-surface-container'}`}>
            <span className="block font-label-lg text-label-lg">{actionLabels[entry.action] ?? entry.action}</span>
            <span className="flex flex-wrap gap-x-4 gap-y-1 font-body-sm text-body-sm text-on-surface-variant mt-1">
              <time dateTime={entry.occurred_at}>{time(entry.occurred_at)}</time>
              <span>{entry.actor_kind === 'SYSTEM' ? 'Hệ thống' : entry.actor_name ?? 'Người dùng'}</span>
            </span>
          </button>
          {active && <div className="xl:hidden"><AuditChangePanel key={entry.id} entry={entry} /></div>}
        </li>;
      })}
    </ul>
  </section>;
}
