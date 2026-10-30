import { Kpi } from './Kpi';

export function StockKpis({ onHand, reserved, available }: { onHand: number; reserved: number; available: number }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      <Kpi tone="primary" label="Vị thế thực tế" value={onHand} code="ON-HAND" note="Tổng hiện vật tại xưởng" icon="warehouse" />
      <Kpi tone="secondary" label="Giữ chỗ" value={reserved} code="RESERVED" note="Đơn chờ/đã thanh toán + phiên đấu giá" icon="lock_clock" />
      <Kpi tone="tertiary" label="Khả dụng mở bán" value={available} code="AVAILABLE" note={`${onHand} − ${reserved} = ${available} món`} icon="check_circle" />
    </section>
  );
}
