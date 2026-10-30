import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderQuery, ordersQuery } from '../../orders/api';
import { ShipmentAside } from '../components/ShipmentAside';
import { ShipmentEventLog } from '../components/ShipmentEventLog';
import { ShipmentKpis } from '../components/ShipmentKpis';
import { ShipmentPanel } from '../components/ShipmentPanel';
import { ShipmentTable } from '../components/ShipmentTable';
import { shipmentCounts } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function ShipmentsPage() {
  const orders = useQuery(ordersQuery('sell', 4000));
  const list = (orders.data ?? []).filter((o) => o.delivery_status || o.shipment_request_status);
  const [pick, setPick] = useState<string | null>(null);
  const row = list.find((o) => o.id === pick) ?? list[0];
  const id = row ? row.id : '';
  const detail = useQuery(orderQuery(id, 2500, !!id));
  const o = detail.data;
  const ship = o?.shipment ?? null;
  const { waiting, moving, delivered } = shipmentCounts(list);
  return <>
    <SellerHeader crumb="Vận đơn mô phỏng" title="Điều phối vận chuyển & bàn giao hiện vật" actions={<span className="nx-chip bg-tertiary/10 text-tertiary"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />Carrier simulator · không phải GHN thật</span>} />
    <ShipmentKpis waiting={waiting} moving={moving} delivered={delivered} row={row} />
    <QueryState pending={orders.isPending} error={orders.error} empty={!list.length} emptyText={<span className="flex flex-col items-center gap-3">Chưa có vận đơn.<Link to="seller/fulfillment" className="nx-btn h-10">Đến hàng chờ chuẩn bị</Link></span>}>
      <ShipmentTable list={list} row={row} onPick={setPick} />
      {row && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <QueryState pending={detail.isPending} error={detail.error}>{o && <ShipmentPanel order={o} seller ops={false} />}</QueryState>
          <ShipmentEventLog ship={ship} />
        </div>
        <ShipmentAside row={row} />
      </div>}
    </QueryState>
  </>;
}
