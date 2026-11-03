import { useQuery } from '@tanstack/react-query';
import { orderEventsQuery } from '../api';
import { derivedSteps } from '../model';
import type { OrderDetail, Shipment } from '../types';
import { time } from '../../../shared/lib/format';
import { actionLabels, labels } from '../../../shared/lib/labels';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function Timeline({ id, bare = false }: { id: string; bare?: boolean }) {
  const events = useQuery(orderEventsQuery(id));
  return <section className={bare ? '' : 'rounded-xl bg-surface-container-low p-6'} data-testid="order-timeline">{!bare && <div className="flex items-center justify-between mb-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="timeline" className="text-primary" />Lịch sử biến động bất biến</h2><span className="font-label-sm text-label-sm text-tertiary">Vận hành · UTC+7</span></div>}
    <QueryState pending={events.isPending} error={events.error} empty={!events.data?.length} emptyText="Chưa có sự kiện liên kết với đơn.">
      <ol className="relative border-l border-outline-variant/40 ml-3 flex flex-col gap-4">{events.data?.map((e) => <li key={e.id} className="ml-5"><span className="absolute -left-3 w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center"><Icon name={e.payment_event ? 'payments' : e.shipment_event ? 'local_shipping' : e.auction_event ? 'gavel' : 'receipt_long'} className="text-[14px] text-primary" /></span>
        <div className="rounded-lg bg-surface-container p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-label-lg text-label-lg text-on-surface">{actionLabels[e.action] ?? e.action}</p><span className="font-mono text-[11px] text-outline">{time(e.occurred_at)}</span></div>
          {(e.old_state || e.new_state) ? <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{e.old_state ? <Badge value={e.old_state} /> : <span className="text-outline">—</span>} <Icon name="arrow_forward" className="text-[14px] align-middle" /> {e.new_state ? <Badge value={e.new_state} /> : '—'}</p> : null}
          {e.reason ? <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{e.reason}</p> : null}
          <p className="font-label-sm text-label-sm text-outline mt-1">Tác nhân: {labels[e.actor_role] ?? e.actor_role} · <span className="font-mono">{e.action}</span></p></div></li>)}</ol>
    </QueryState></section>;
}
export function DerivedTimeline({ o, ship }: { o: OrderDetail; ship: Shipment | null }) {
  const steps = derivedSteps(o, ship);
  return <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2 mb-4"><Icon name="timeline" className="text-primary" />Tiến trình đơn</h2>
    <ol className="flex flex-col gap-3">{steps.map(([label, at, icon]) => <li key={label} className={`flex items-center gap-3 ${at ? '' : 'opacity-50'}`}><span className={`w-8 h-8 rounded-full flex items-center justify-center ${at ? 'bg-tertiary/15 text-tertiary' : 'bg-surface-container-high text-outline'}`}><Icon name={icon} className="text-[18px]" /></span><span className="flex-1 font-label-md text-label-md">{label}</span><span className="font-mono text-[11px] text-outline">{at ? time(at) : 'Chưa diễn ra'}</span></li>)}</ol>
    <p className="mt-3 font-label-sm text-label-sm text-outline">Nhật ký chi tiết dành cho vận hành (quyền EVENT_LOG.VIEW).</p></section>;
}

