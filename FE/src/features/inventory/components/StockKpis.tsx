import { Kpi } from './Kpi';

export function StockKpis({ onHand, reserved, available }: { onHand: number; reserved: number; available: number }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      <Kpi tone="primary" label="Tồn thực tế" value={onHand} code="ON-HAND" note="Tổng số sản phẩm đang có" icon="warehouse" />
      <Kpi tone="secondary" label="Đang giữ" value={reserved} code="RESERVED" note="Dành cho đơn hàng và phiên đấu giá" icon="lock_clock" />
      <Kpi tone="tertiary" label="Khả dụng" value={available} code="AVAILABLE" note="Còn có thể bán" icon="check_circle" />
    </section>
  );
}
