/** The three counts of the fulfilment flow on one line: waiting to be picked, packed and waiting for a label, handed to the courier. */
export function FulfillmentKpis({ paid, preparing, shipping }: { paid: number; preparing: number; shipping: number }) {
  const item = (label: string, value: number, hint: string, tone = '') => <div className="flex items-baseline gap-2"><dt className="font-label-md text-label-md text-on-surface-variant">{label}</dt><dd className={`font-headline-sm text-headline-sm tabular-nums ${tone}`}>{value}</dd><dd className="font-body-sm text-body-sm text-outline hidden sm:block">{hint}</dd></div>;
  return (
    <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-2" aria-label="Tình hình xử lý đơn">
      {item('Chờ lấy hàng', paid, 'đã thanh toán', paid > 0 ? 'text-primary' : '')}
      {item('Đã đóng gói', preparing, 'chờ vận đơn / bàn giao')}
      {item('Đã bàn giao', shipping, 'đang ở đơn vị vận chuyển', 'text-tertiary')}
    </dl>
  );
}
