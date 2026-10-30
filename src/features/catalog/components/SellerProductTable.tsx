import { submitProduct, catalogKeys } from '../api';
import type { Product } from '../types';
import { ActionButton } from '../../../shared/ui/Actions';
import { vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

const MODERATION_LABEL: Record<string, string> = { DRAFT: 'Chưa gửi duyệt', PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối' };

function StockCell({ p }: { p: Product }) {
  if (p.ever_stocked === false) return <div className="flex flex-col items-end gap-1"><span className="nx-chip bg-tertiary/15 text-tertiary" data-testid="stock-never">Chưa nhập tồn</span><Link to={'seller/inventory/adjust?product=' + p.id} className="font-label-sm text-label-sm text-primary hover:underline">Nhập tồn</Link></div>;
  if (p.available_quantity <= 0) return <span className="nx-chip bg-error-container/40 text-error" data-testid="stock-out">Hết hàng</span>;
  return <><span className="font-headline-sm text-headline-sm">{p.available_quantity}</span> <span className="text-on-surface-variant">chiếc</span></>;
}

export function SellerProductTable({ list, total }: { list: readonly Product[]; total: number }) {
  return (
      <div className="rounded-xl bg-surface-container-low overflow-x-auto"><table className="nx-table w-full min-w-[980px]"><thead><tr><th>Mã SKU & tác phẩm</th><th>Danh mục</th><th>Xuất bản</th><th>Duyệt</th><th className="text-right">Tồn khả dụng</th><th className="text-right">Giá niêm yết</th><th className="text-right">Thao tác</th></tr></thead>
        <tbody>{list.map((p) => <tr key={p.id} data-sku={p.sku_code}><td><div className="flex items-center gap-3"><ProductImage src={p.main_image_ref} alt="" className="w-14 h-14 rounded-lg object-cover" /><div className="min-w-0"><p className="font-headline-sm text-headline-sm text-primary">{p.sku_code}</p><p className="font-label-md text-label-md text-on-surface truncate max-w-[220px]">{p.title}</p></div></div></td><td className="text-on-surface-variant">{p.category_name}</td><td><Badge value={p.status} /></td><td><Badge value={p.moderation_status} label={MODERATION_LABEL[p.moderation_status]} />{p.moderation_status === 'REJECTED' && p.moderation_reason && <p className="font-body-sm text-body-sm text-error mt-1 max-w-[200px]">{p.moderation_reason}</p>}{(p.moderation_status === 'DRAFT' || p.moderation_status === 'REJECTED') && <div className="mt-1"><ActionButton className="nx-btn-ghost" icon="send" refresh={[catalogKeys.sellerProducts]} work={() => submitProduct(p.id)} successText={null}>Gửi duyệt</ActionButton></div>}</td><td className="text-right"><StockCell p={p} /></td><td className="text-right font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(p.price_amount)}</td>
          <td className="text-right"><div className="flex justify-end gap-1"><Link to={'seller/products/' + p.id + '/edit'} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel={'Sửa ' + p.title}><Icon name="edit_note" /></Link><Link to={'seller/inventory/ledger?product=' + p.id} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel={'Lịch sử tồn ' + p.title}><Icon name="history" /></Link>{p.status === 'ACTIVE' && <Link to={'products/' + p.id} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel="Xem trang công khai"><Icon name="open_in_new" /></Link>}</div></td></tr>)}</tbody></table>
        <div className="px-4 py-3 font-label-sm text-label-sm text-outline">Hiển thị {list.length} / {total} tác phẩm</div></div>
  );
}
