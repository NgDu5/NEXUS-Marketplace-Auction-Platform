import { orderEffects } from '../../orders/api';
import type { DeliveryStatus, Shipment } from '../../orders/types';
import { carrierEvent } from '../api';
import { CARRIER_EVENT_LABEL, JOURNEY_STEPS, journeyIndex, nextCarrierEvents } from '../model';
import { time } from '../../../shared/lib/format';
import { labels } from '../../../shared/lib/labels';
import { carrierStatusLabel } from '../ghnStatus';
import { ActionButton } from '../../../shared/ui/Actions';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function ShipmentJourney({ orderId, ship, updater }: { orderId: string; ship: Shipment; updater: boolean }) {
  const at = journeyIndex(ship);
  const next: DeliveryStatus[] = nextCarrierEvents(ship);
  return (
    <div className="rounded-xl bg-surface-container p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between"><h3 className="font-label-lg text-label-lg">Hành trình chuyển phát</h3><span className="nx-chip bg-tertiary/10 text-tertiary">{labels[ship.delivery_status]}</span></div>
      <ol className="grid grid-cols-4 gap-1">{JOURNEY_STEPS.map(([key, label, icon], n) => { const done = n === 0 ? ship.request_status === 'SUCCEEDED' : at >= n && !(key === 'DELIVERED' && ship.delivery_status === 'DELIVERY_FAILED'); return <li key={key} className="flex flex-col items-center text-center gap-1"><span className={`w-10 h-10 rounded-full flex items-center justify-center ${done ? 'bg-tertiary/20 text-tertiary ring-1 ring-tertiary' : 'bg-surface-container-high text-outline'}`}><Icon name={icon} className="text-[18px]" /></span><span className={`font-label-sm text-label-sm ${done ? 'text-tertiary' : 'text-on-surface-variant'}`}>{label}</span></li>; })}</ol>
      <dl className="grid grid-cols-2 gap-2 font-body-sm text-body-sm">{carrierStatusLabel(ship.carrier_status) && <><dt className="text-outline">Trạng thái GHN</dt><dd data-testid="carrier-status">{carrierStatusLabel(ship.carrier_status)}</dd></>}<dt className="text-outline">Bàn giao</dt><dd>{time(ship.handed_over_at)}</dd><dt className="text-outline">Sự kiện gần nhất</dt><dd>{time(ship.carrier_event_at)}</dd><dt className="text-outline">Đã giao</dt><dd>{time(ship.delivered_at)}</dd></dl>
      {ship.delivery_status === 'DELIVERY_FAILED' && <Notice tone="error" title="Giao thất bại">Hàng đã xuất khỏi tồn khi bàn giao; hệ thống không tự cộng lại tồn, hủy hay hoàn tiền. Bộ phận hỗ trợ sẽ liên hệ để xử lý.</Notice>}
      {next.length > 0 && (updater ? <div><p className="font-label-sm text-label-sm uppercase text-primary mb-2">Cập nhật trạng thái vận chuyển</p><div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{next.map((st) => <ActionButton refresh={orderEffects(orderId)} key={st} className={st === 'DELIVERY_FAILED' ? 'nx-btn-danger h-10 w-full' : 'nx-btn-secondary h-10 w-full'} work={() => carrierEvent(ship.id, st)}>{CARRIER_EVENT_LABEL[st]}</ActionButton>)}</div></div>
        : <p className="rounded-lg bg-surface-container-low p-3 font-body-sm text-body-sm text-on-surface-variant">Trạng thái giao hàng được cập nhật tự động theo thông tin từ đơn vị vận chuyển.</p>)}
    </div>
  );
}
