import type { OrderSummary } from '../../orders/types';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function ShipmentTable({ list, row, onPick }: { list: readonly OrderSummary[]; row: OrderSummary | undefined; onPick: (id: string) => void }) {
  return (
      <div className="rounded-xl bg-surface-container-low overflow-x-auto mb-6"><table className="nx-table w-full min-w-[820px] [&_td]:!px-2.5 [&_th]:!px-2.5"><thead><tr><th>Đơn hàng</th><th>Sản phẩm</th><th>Mã vận đơn</th><th title="Yêu cầu vận đơn">Yêu cầu</th><th>Giao hàng</th><th>Đơn</th><th className="text-right">Thao tác</th></tr></thead>
        <tbody>{list.map((x) => <tr key={x.id} aria-selected={x === row} className={x === row ? 'bg-surface-container-high' : ''}><td><Link to={'seller/orders/' + x.id} className="text-primary hover:underline font-label-lg text-label-lg whitespace-nowrap">{x.order_number}</Link><p className="font-label-sm text-label-sm text-outline whitespace-nowrap">{time(x.created_at)}</p></td><td><div className="flex items-center gap-2"><ProductImage src={x.first_image} alt="" className="w-10 h-10 rounded object-cover" /><span className="line-clamp-2 min-w-[130px] max-w-[180px]">{x.first_title}</span></div></td><td className="font-mono text-[12px] text-primary"><span className="block max-w-[112px] truncate" title={x.tracking_code ?? undefined}>{x.tracking_code || '—'}</span></td><td><Badge value={x.shipment_request_status} /></td><td><Badge value={x.delivery_status} /></td><td><Badge value={x.status} /></td><td className="text-right"><div className="flex flex-col items-end gap-1 whitespace-nowrap"><button type="button" className="nx-btn-ghost" aria-pressed={x === row} onClick={() => onPick(x.id)}>Xem chi tiết<Icon name="expand_more" className="text-[18px]" /></button><Link to={'seller/orders/' + x.id} className="nx-btn-ghost">Mở đơn<Icon name="chevron_right" className="text-[18px]" /></Link></div></td></tr>)}</tbody></table></div>
  );
}
