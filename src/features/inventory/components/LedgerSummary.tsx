import type { Reservation, Stock } from '../types';

export function LedgerSummary({ live, p, sumHand, sumRes, balanced }: { live: readonly Reservation[]; p: Stock; sumHand: number; sumRes: number; balanced: boolean | null }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Giữ chỗ đang mở</p><p className="font-headline-lg text-headline-lg text-primary">{String(live.length).padStart(2, '0')}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{live.reduce((x, h) => x + h.quantity, 0)} món đang được bảo vệ</p></div>
      <div className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Số dư từ sổ cái</p><p className="font-headline-lg text-headline-lg text-tertiary">{sumHand} / {sumRes}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Thực có / đang giữ (cộng dồn bút toán)</p></div>
      <div className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Khớp bộ đếm</p><p className={`font-headline-lg text-headline-lg ${balanced === false ? 'text-error' : 'text-tertiary'}`}>{balanced === null ? '—' : balanced ? 'Khớp' : 'Lệch'}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{balanced === null ? 'Hơn 100 bút toán: chỉ hiển thị 100 gần nhất' : `Bộ đếm: ${p.on_hand_quantity} / ${p.reserved_quantity}`}</p></div>
      <div className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Tỷ lệ bán vượt</p><p className="font-headline-lg text-headline-lg text-primary">0</p><p className="font-body-sm text-body-sm text-on-surface-variant">Ràng buộc DB: giữ ≤ thực có</p></div>
    </section>
  );
}
