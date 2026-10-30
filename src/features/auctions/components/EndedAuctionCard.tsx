import type { SellerAuction } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function EndedAuctionCard({ a }: { a: SellerAuction }) {
  return (
    <article key={a.id} className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4"><div className="flex flex-col md:flex-row md:items-center gap-4"><ProductImage src={a.image_ref_snapshot} alt="" className="w-16 h-16 rounded-lg object-cover" /><div className="flex-1"><p className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-2">#{a.id.slice(0, 8)} <Badge value={a.status} /></p><h3 className="font-headline-sm text-headline-sm">{a.product_title_snapshot}</h3></div><div className="grid grid-cols-2 gap-4"><div><p className="font-label-sm text-label-sm text-outline">Giá gõ búa</p><p className="font-headline-sm text-headline-sm text-primary tabular-nums">{a.highest_amount ? vnd(a.highest_amount) : '—'}</p></div></div></div>
          {a.order_id ? <div className="rounded-lg bg-surface-container p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"><p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-2"><Icon name="local_shipping" className="text-primary" />Đã sinh đơn kết quả — người thắng phải thanh toán trước hạn ghi trên đơn (tính từ lúc có kết quả), sau đó chuẩn bị & bàn giao như đơn thường.</p><Link to={'seller/orders/' + a.order_id} className="nx-btn h-10">Mở đơn kết quả →</Link></div> : <p className="font-body-sm text-body-sm text-on-surface-variant">{a.status === 'NO_BIDS' ? 'Không có lượt đặt — đơn vị giữ đã được nhả về khả dụng.' : 'Không có đơn kết quả.'}</p>}</article>
  );
}
