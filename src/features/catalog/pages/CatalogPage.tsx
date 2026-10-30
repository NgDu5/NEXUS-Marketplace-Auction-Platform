import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute, withQuery } from '../../../shared/lib/router';
import { categoriesQuery, PAGE_SIZE, productListQuery } from '../api';
import { CatalogFilters } from '../components/CatalogFilters';
import { CatalogPager } from '../components/CatalogPager';
import { ProductCard, QuickBuyError } from '../components/ProductCard';
import { ProductGrid } from '../components/ProductGrid';
import { useQuickBuy } from '../hooks/useQuickBuy';
import type { ProductSort } from '../types';
import { go } from '../../../shared/lib/navigation';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function CatalogPage() {
  const { query } = useRoute();
  const q = query.get('q') ?? '';
  const category = query.get('category') ?? '';
  const page = Math.max(0, Number(query.get('page') ?? 0) || 0);
  const sort = (['newest', 'price_asc', 'price_desc'].includes(query.get('sort') ?? '') ? query.get('sort') : 'newest') as ProductSort;
  const min = query.get('min') ?? '';
  const max = query.get('max') ?? '';
  const [text, setText] = useState(q);
  const products = useQuery(productListQuery(q, category, page, sort, min, max));
  const categories = useQuery(categoriesQuery());
  const quick = useQuickBuy();
  const nav = (p: Record<string, string | number | undefined>) => go(withQuery('catalog', { q, category, sort: sort === 'newest' ? undefined : sort, min, max, page: 0, ...p }));
  const list = products.data ?? [];
  const categoryName = categories.data?.find((c) => c.id === category)?.name;
  return <div className="max-w-[1440px] mx-auto w-full px-gutter-mobile md:px-margin py-space-xl flex flex-col gap-space-xl">
    <div className="flex flex-wrap items-center justify-between gap-y-space-sm">
      <nav className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant" aria-label="Breadcrumb"><Link to="" className="hover:text-primary transition-colors">Trang chủ</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><Link to="catalog" className="hover:text-primary transition-colors">Danh mục sản phẩm</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><span className="text-on-surface font-medium">{categoryName ? String(categoryName) : 'Tất cả tác phẩm đang mở bán'}</span></nav>
      <div className="flex items-center gap-space-sm bg-surface-container-low px-3 py-1.5 rounded-full shadow-sm"><span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" /><span className="font-label-sm text-label-sm text-tertiary tracking-wider uppercase">Seller tự giữ hàng • Giao vận mô phỏng</span></div>
    </div>
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-space-lg">
      <div className="flex flex-col gap-space-xs max-w-3xl"><div className="flex items-center gap-2"><span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-primary">Mua ngay giá cố định</span></div><h1 className="font-display-lg-mobile text-display-lg-mobile md:font-headline-xl md:text-headline-xl text-on-surface tracking-tight">Bộ sưu tập giám tuyển — sản phẩm cố định</h1><p className="font-body-md text-body-md text-on-surface-variant">Giá niêm yết do người bán đặt; tổng thanh toán chính thức được báo giá tại bước checkout.</p></div>
      <div className="flex items-center gap-space-xs text-right shrink-0"><span className="font-label-md text-label-md text-outline">Trang</span><span className="font-label-lg text-label-lg text-primary font-bold">{page + 1}</span><span className="font-label-md text-label-md text-outline">· {list.length} tác phẩm</span></div>
    </div>
    <form className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-center bg-surface-container-low p-space-md rounded-xl shadow-md" role="search" onSubmit={(e) => { e.preventDefault(); nav({ q: text }); }}>
      <div className="lg:col-span-8 relative"><Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]" /><input aria-label="Tìm kiếm" value={text} onChange={(e) => setText(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-surface-container rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high transition-colors" placeholder="Tìm kiếm theo tên tác phẩm hoặc người bán..." type="search" /></div>
      <div className="lg:col-span-4 flex items-center justify-end gap-space-sm"><label htmlFor="sort" className="font-label-md text-label-md text-on-surface-variant shrink-0">Sắp xếp:</label><div className="relative w-full sm:w-60"><select id="sort" value={sort} onChange={(e) => nav({ sort: e.target.value === 'newest' ? undefined : e.target.value })} className="w-full appearance-none bg-surface-container text-on-surface font-label-md text-label-md py-3 pl-3.5 pr-9 rounded-lg focus:outline-none cursor-pointer"><option value="newest">Mới nhất</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option></select><Icon name="expand_more" className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline text-[18px]" /></div></div>
    </form>
    {(q || category || min || max) && <div className="flex flex-wrap items-center gap-space-xs font-label-sm text-label-sm"><span className="text-outline uppercase tracking-wider py-1 mr-1">Bộ lọc kích hoạt:</span>
      {q && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">“{q}”<button type="button" aria-label="Bỏ lọc từ khóa" onClick={() => { setText(''); nav({ q: '' }); }} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {category && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">{String(categoryName ?? 'Danh mục')}<button type="button" aria-label="Bỏ lọc danh mục" onClick={() => nav({ category: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {(min || max) && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">Giá {min || '0'} – {max || '∞'}<button type="button" aria-label="Bỏ lọc giá" onClick={() => nav({ min: '', max: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      <button type="button" className="text-primary hover:underline ml-2" onClick={() => { setText(''); go('catalog'); }}>Xóa tất cả bộ lọc</button></div>}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
      <CatalogFilters category={category} categories={categories.data ?? []} onCategory={(id) => nav({ category: id })} min={min} max={max} onPrice={(lo, hi) => nav({ min: lo, max: hi })} />
      <div className="xl:col-span-9 flex flex-col gap-space-lg">
        <QuickBuyError quick={quick} />
        <QueryState pending={products.isPending} error={products.error} empty={!list.length} emptyText="Không có tác phẩm phù hợp bộ lọc.">
          <ProductGrid>{list.map((p) => <ProductCard key={p.id} product={p} quick={quick} />)}</ProductGrid>
        </QueryState>
        <CatalogPager page={page} count={products.data?.length ?? 0} pageSize={PAGE_SIZE} onPage={(n) => nav({ page: n })} />
      </div>
    </div>
  </div>;
}
