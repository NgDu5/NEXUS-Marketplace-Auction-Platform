import type { Reservation, Stock } from '../types';

/** Three facts about the product's stock history: what is held right now, what the entries add up to, and whether that agrees with the stock shown. */
export function LedgerSummary({ live, p, sumHand, sumRes, balanced }: { live: readonly Reservation[]; p: Stock; sumHand: number; sumRes: number; balanced: boolean | null }) {
  const item = (label: string, value: React.ReactNode, note: string, tone = '') => <div><dt className="font-label-md text-label-md text-on-surface-variant">{label}</dt><dd className={`font-headline-md text-headline-md tabular-nums ${tone}`}>{value}</dd><dd className="font-body-sm text-body-sm text-on-surface-variant">{note}</dd></div>;
  return (
    <dl className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 rounded-xl bg-surface-container-low p-5">
      {item('Đang giữ hàng', live.length, `${live.reduce((x, h) => x + h.quantity, 0)} món được giữ cho đơn và phiên đấu giá`, 'text-primary')}
      {item('Cộng từ lịch sử', `${sumHand} thực tế · ${sumRes} đang giữ`, 'Tổng các lần nhập, bán, giữ và nhả hàng')}
      {item('Khớp với tồn hiện tại', balanced === null ? '—' : balanced ? 'Khớp' : 'Lệch', balanced === null ? 'Hơn 100 dòng: chỉ hiển thị 100 dòng gần nhất' : `Tồn hiện tại: ${p.on_hand_quantity} thực tế · ${p.reserved_quantity} đang giữ`, balanced === false ? 'text-error' : 'text-tertiary')}
    </dl>
  );
}
