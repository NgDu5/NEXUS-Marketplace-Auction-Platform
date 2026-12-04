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

import type { SellerSort, SortDir } from '../model';
import { isHiddenPage } from '../../../shared/lib/hiddenPages';

function SortHead({ label, by, sort, dir, onSort, right = false }: { label: string; by: SellerSort; sort: SellerSort; dir: SortDir; onSort: (by: SellerSort) => void; right?: boolean }) {
  const active = sort === by;
  return <th className={right ? 'text-right' : ''} aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}><button type="button" onClick={() => onSort(by)} className="inline-flex items-center gap-1 hover:text-primary" data-sort={by}>{label}<Icon name={active ? (dir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'} className="text-[14px]" /></button></th>;
}

export function SellerProductTable({ list, total, sort = 'newest', dir = 'desc', onSort = () => undefined }: { list: readonly Product[]; total: number; sort?: SellerSort; dir?: SortDir; onSort?: (by: SellerSort) => void }) {
  return (
      <div className="rounded-xl bg-surface-container-low overflow-x-auto"><table className="nx-table w-full min-w-[980px]"><thead><tr><SortHead label="Mã SKU & sản phẩm" by="title" sort={sort} dir={dir} onSort={onSort} /><SortHead label="Danh mục" by="category" sort={sort} dir={dir} onSort={onSort} /><th>Xuất bản</th><SortHead label="Duyệt" by="moderation" sort={sort} dir={dir} onSort={onSort} /><SortHead label="Tồn khả dụng" by="stock" sort={sort} dir={dir} onSort={onSort} right /><SortHead label="Giá niêm yết" by="price" sort={sort} dir={dir} onSort={onSort} right /><th className="text-right">Thao tác</th></tr></thead>
        <tbody>{list.map((p) => <tr key={p.id} data-sku={p.sku_code}><td><div className="flex items-center gap-3"><ProductImage src={p.main_image_ref} alt="" className="w-14 h-14 rounded-lg object-cover" /><div className="min-w-0"><p className="font-headline-sm text-headline-sm text-primary">{p.sku_code}</p><p className="font-label-md text-label-md text-on-surface truncate max-w-[220px]">{p.title}</p></div></div></td><td className="text-on-surface-variant">{p.category_name}</td><td><Badge value={p.status} /></td><td><div className="flex flex-col items-start gap-1.5" data-testid={`moderation-cell-${p.sku_code}`}><Badge value={p.moderation_status} label={MODERATION_LABEL[p.moderation_status]} />{p.moderation_status === 'REJECTED' && p.moderation_reason && <p className="font-body-sm text-body-sm text-error max-w-[200px]">{p.moderation_reason}</p>}{(p.moderation_status === 'DRAFT' || p.moderation_status === 'REJECTED') && <ActionButton className="nx-btn-ghost h-8 px-3 border border-[#D4B483]/30 bg-[#D4B483]/10 text-[#DBC39C] hover:bg-[#D4B483]/20" icon="send" refresh={[catalogKeys.sellerProducts]} work={() => submitProduct(p.id)} successText={null}>Gửi duyệt</ActionButton>}</div></td><td className="text-right"><StockCell p={p} /></td><td className="text-right font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(p.price_amount)}</td>
          <td className="text-right"><div className="flex justify-end gap-1"><Link to={'seller/products/' + p.id + '/edit'} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel={'Sửa ' + p.title}><Icon name="edit_note" /></Link>{!isHiddenPage('seller/inventory/ledger') && <Link to={'seller/inventory/ledger?product=' + p.id} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel={'Lịch sử tồn ' + p.title}><Icon name="history" /></Link>}{p.status === 'ACTIVE' && <Link to={'products/' + p.id} className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary" ariaLabel="Xem trang công khai"><Icon name="open_in_new" /></Link>}</div></td></tr>)}</tbody></table>
        <div className="px-4 py-3 font-label-sm text-label-sm text-outline">Hiển thị {list.length} / {total} sản phẩm</div></div>
  );
}
