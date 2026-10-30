import type { AuditEntry } from '../types';
import { time } from '../../../shared/lib/format';
import { actionLabels, labels } from '../../../shared/lib/labels';
import { Icon } from '../../../shared/ui/Icon';

export function AuditTimeline({ list, total, selected, onPick }: { list: readonly AuditEntry[]; total: number; selected: AuditEntry | undefined; onPick: (id: string) => void }) {
  return (
        <section className="xl:col-span-7 flex flex-col gap-3" aria-label="Dòng thời gian kiểm toán">
          <h2 className="font-headline-md text-headline-md flex items-center gap-2">Dòng thời gian kiểm toán bất biến<span className="nx-chip bg-tertiary/10 text-tertiary">{list.length} bản ghi khớp</span></h2>
          <ul className="flex flex-col gap-3">{list.map((a) => { const on = a === selected; return <li key={a.id}><button type="button" aria-pressed={on} onClick={() => onPick(a.id)} className={`w-full text-left rounded-xl p-4 flex flex-col gap-2 ${on ? 'bg-surface-container-high ring-1 ring-primary/60' : 'bg-surface-container-low hover:bg-surface-container'}`}>
            <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[12px] text-on-surface">{time(a.occurred_at)}</span><span className="nx-chip bg-primary/15 text-primary font-mono text-[11px]">{a.action}</span><span className="nx-chip bg-surface-container-highest text-on-surface-variant">{labels[a.actor_kind] ?? a.actor_kind}</span></div>
            <p className="font-label-lg text-label-lg">{actionLabels[a.action] ?? a.action}</p>
            {(a.old_state || a.new_state) ? <p className="font-body-sm text-body-sm text-on-surface-variant">Trạng thái: {a.old_state || '—'} → {a.new_state || '—'}</p> : null}
            <span className="rounded-lg bg-surface-container-lowest px-3 py-2 flex flex-wrap gap-x-4 gap-y-1 font-body-sm text-body-sm text-on-surface-variant"><span className="flex items-center gap-1"><Icon name="person" className="text-[16px]" />Tác nhân {a.actor_id ? <span className="font-mono text-[12px]">{a.actor_id.slice(0, 8)}</span> : 'hệ thống'}</span>{a.details && <span className="min-w-0 break-words">Lý do: {a.details}</span>}</span></button></li>; })}</ul>
          <p className="font-label-sm text-label-sm text-on-surface-variant">Hiển thị {list.length} / {total} sự kiện gần nhất (tối đa 100); làm mới tự động mỗi 8 giây.</p>
        </section>
  );
}
