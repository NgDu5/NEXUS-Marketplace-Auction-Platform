import type { Shipment } from '../../orders/types';
import { shipmentEvents } from '../model';
import { time } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function ShipmentEventLog({ ship }: { ship: Shipment | null }) {
  const events = ship ? shipmentEvents(ship) : [];
  return (
          <section className="rounded-xl bg-surface-container-low p-5" aria-label="Nhật ký sự kiện vận chuyển"><div className="flex items-center justify-between gap-2 mb-3"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="timeline" className="text-primary" />Nhật ký sự kiện vận chuyển</h2><span className="font-label-sm text-label-sm text-outline">Mã theo dõi {ship?.tracking_code || '—'}</span></div>
            <div className="overflow-x-auto"><table className="nx-table w-full min-w-[520px]"><thead><tr><th>Sự kiện</th><th>Mã trạng thái</th><th>Thời điểm</th></tr></thead><tbody>{events.map(([code, label, at]) => <tr key={label}><td>{label}</td><td><span className="font-mono text-[12px] text-on-surface-variant">{code}</span></td><td className="font-mono text-[12px]">{at ? time(at) : 'Chưa xảy ra'}</td></tr>)}{!events.length && <tr><td colSpan={3} className="text-on-surface-variant">Chưa có vận đơn để hiển thị sự kiện.</td></tr>}</tbody></table></div>
            </section>
  );
}
