import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute, withQuery } from '../../../shared/lib/router';
import { sellerProductsQuery } from '../api';
import { SellerProductStats } from '../components/SellerProductStats';
import { SellerProductTable } from '../components/SellerProductTable';
import { countByStatus, filterSellerProducts, sortSellerProducts, type SellerKind, type SellerSort, type SortDir } from '../model';
import type { ProductStatus } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

const KIND_TABS: [SellerKind, string][] = [['', 'Tất cả'], ['sale', 'Hàng bán giá cố định'], ['auction', 'Hàng đấu giá']];
const STATUS_TABS: [string, string][] = [['', 'Tất cả'], ['ACTIVE', 'Đang hoạt động'], ['INACTIVE', 'Tạm ẩn'], ['DRAFT', 'Bản nháp'], ['ARCHIVED', 'Lưu trữ']];

export function SellerProductsPage() {
  const { query } = useRoute();
  const status = query.get('status') ?? '';
  const kind = (['sale', 'auction'].includes(query.get('kind') ?? '') ? query.get('kind') : '') as SellerKind;
  const saved = query.get('saved');
  const [sort, setSort] = useState<SellerSort>('newest');
  const [dir, setDir] = useState<SortDir>('desc');
  const onSort = (by: SellerSort) => { if (by === sort) setDir(dir === 'asc' ? 'desc' : 'asc'); else { setSort(by); setDir('asc'); } };
  const [text, setText] = useState('');
  const products = useQuery(sellerProductsQuery());
  const all = useMemo(() => products.data ?? [], [products.data]);
  const list = sortSellerProducts(filterSellerProducts(all, status, text, kind), sort, dir);
  const savedProduct = saved ? all.find((p) => p.id === saved) : undefined;
  return <>
    <SellerHeader crumb="Danh sách sản phẩm" title="Quản lý sản phẩm & niêm yết"
      actions={<><Link to="seller/products/new?mode=sale" className="nx-btn-secondary"><Icon name="add" className="text-[18px]" />Đăng bán</Link><Link to="seller/products/new?mode=auction" className="nx-btn"><Icon name="gavel" className="text-[18px]" />Đăng đấu giá</Link></>} />
    {saved && <Notice tone="ok" title="Đã tạo sản phẩm" className="mb-6">{savedProduct ? <>“{savedProduct.title}” đã được lưu{savedProduct.moderation_status === 'DRAFT' ? '. Bước tiếp theo: bấm Gửi duyệt để nhân viên kiểm duyệt' : ''}{savedProduct.ever_stocked === false ? '; nhập tồn trong mục Tồn kho trước khi bán hoặc tạo phiên đấu giá' : ''}.</> : 'Sản phẩm đã được lưu.'}</Notice>}
    <SellerProductStats all={all} />
    <section className="rounded-xl bg-surface-container-low p-4 mb-6 flex flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Loại hàng" data-testid="kind-tabs">{KIND_TABS.map(([k, l]) => <button key={k || 'all'} type="button" role="tab" aria-selected={kind === k} onClick={() => go(withQuery('seller/products', { status: status || undefined, kind: k || undefined }))} className={kind === k ? 'nx-btn h-9 px-4' : 'nx-btn-secondary h-9 px-4'}>{l}</button>)}</div>
      <label className="relative"><span className="sr-only">Tìm sản phẩm</span><Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Tìm theo mã SKU, tên sản phẩm…" className="nx-input pl-10 h-11" /></label>
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist">{STATUS_TABS.map(([k, l]) => <button key={k || 'all'} type="button" role="tab" aria-selected={status === k} onClick={() => go(withQuery('seller/products', { status: k || undefined }))} className={`px-3 h-8 rounded-full whitespace-nowrap font-label-md text-label-md ${status === k ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>{l} <span className="text-outline">{k ? countByStatus(all, k as ProductStatus) : all.length}</span></button>)}</div>
    </section>
    <QueryState pending={products.isPending} error={products.error} empty={!list.length} emptyText={<span className="flex flex-col items-center gap-3">Chưa có sản phẩm phù hợp.<Link to="seller/products/new" className="nx-btn h-10">Tạo sản phẩm đầu tiên</Link></span>}>
      <SellerProductTable list={list} total={all.length} sort={sort} dir={dir} onSort={onSort} />
    </QueryState>
  </>;
}

