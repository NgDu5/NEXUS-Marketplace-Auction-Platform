import { HOLD_LABEL } from '../model';
import type { Reservation, Stock } from '../types';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function HoldsTable({ id, p, image, holds, pending, error }: { id: string; p: Stock; image: string | undefined; holds: readonly Reservation[]; pending: boolean; error: Error | null }) {
  const images = { [id]: image };
  return (
    <section className="rounded-xl bg-surface-container-low overflow-hidden mb-6"><div className="px-5 py-4 flex items-center justify-between"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2"><Icon name="lock_clock" className="text-primary" />Hàng đang được giữ <span className="nx-chip bg-surface-container-highest text-on-surface-variant">{holds.length}</span></h2><span className="font-label-sm text-label-sm text-tertiary">Tự cập nhật</span></div>
      <QueryState pending={pending} error={error} empty={!holds.length} emptyText="Chưa có đơn hoặc phiên đấu giá nào đang giữ hàng của sản phẩm này."><div className="overflow-x-auto"><table className="nx-table w-full min-w-[760px]"><thead><tr><th>Sản phẩm</th><th>Đơn / phiên</th><th>Lý do giữ</th><th>Thời hạn</th><th>Trạng thái</th></tr></thead><tbody>{holds.map((h) => <tr key={h.id}><td><div className="flex items-center gap-3"><ProductImage src={images[id]} alt="" className="w-10 h-10 rounded object-cover" /><div><p className="font-label-lg text-label-lg">{p.sku_code} × {h.quantity}</p><p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">{p.title}</p></div></div></td>
        <td>{h.order_id ? <Link to={'seller/orders/' + h.order_id} className="text-primary hover:underline">{h.order_number}</Link> : h.auction_id ? <Link to={'auctions/' + h.auction_id} className="text-secondary hover:underline">Phiên {h.auction_id.slice(0, 8)}</Link> : '—'}</td>
        <td className="font-body-sm text-body-sm">{h.auction_id && !h.order_id ? 'Giữ suốt phiên đấu giá' : h.auction_id ? 'Chuyển từ phiên sang đơn thắng' : 'Chờ thanh toán (giữ 30 phút)'}</td>
        <td className="font-body-sm text-body-sm">{h.status === 'HELD' && h.expires_at ? <span className="text-primary"><Countdown deadline={h.expires_at} /> (tự xử lý khi hết hạn)</span> : h.status === 'CONFIRMED' ? 'Không giới hạn (đã thanh toán)' : h.status === 'HELD' ? 'Đến khi phiên kết thúc' : time(h.released_at ?? h.shipped_at)}</td>
        <td><Badge value={h.status === 'HELD' ? 'PENDING' : h.status === 'CONFIRMED' ? 'PAID' : h.status === 'SHIPPED' ? 'HANDED_OVER' : 'CANCELLED'} label={HOLD_LABEL[h.status]} /></td></tr>)}</tbody></table></div></QueryState></section>
  );
}
