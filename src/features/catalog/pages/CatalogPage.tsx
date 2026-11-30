import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { categoriesQuery, PAGE_SIZE, productCountQuery, productListQuery } from '../api';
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
import { useSession } from '../../identity/hooks/useSession';
import { formFiltersFromQuery, hasSearchFilters, searchPath } from '../savedSearches';

export function CatalogPage() {
  const { query } = useRoute();
  const { signed, can } = useSession();
  const filters = formFiltersFromQuery(query);
  const { q, category, min, max, stock: inStock, maker, period } = filters;
  const page = Math.max(0, Number(query.get('page') ?? 0) || 0);
  const sort = (['newest', 'price_asc', 'price_desc'].includes(query.get('sort') ?? '') ? query.get('sort') : 'newest') as ProductSort;
  const [draft, setDraft] = useState({ q, text: q });
  const text = draft.q === q ? draft.text : q;
  const setText = (value: string) => setDraft({ q, text: value });
  const products = useQuery(productListQuery(q, category, page, sort, min, max, inStock, maker, period));
  const categories = useQuery(categoriesQuery());
  const matches = useQuery(productCountQuery({ q, category, min, max, inStock: !!inStock, maker, period }));
  const quick = useQuickBuy();
  const nav = (p: Record<string, string | number | undefined>) => go(searchPath('catalog', filters, { sort: sort === 'newest' ? undefined : sort, page: 0, ...p }));
  const list = products.data ?? [];
  const categoryName = categories.data?.find((c) => c.id === category)?.name;
  const canSave = !signed || can('CART.MANAGE');
  const savePath = searchPath('saved-searches', filters, { create: 1 });
  const utilityLinkCls =
    "relative inline-flex items-center gap-1.5 min-h-11 w-fit py-2 font-label-md text-label-md text-primary no-underline transition-colors hover:text-[#EFE0C3] after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-2 after:h-px after:bg-current after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200";
  return <div className="max-w-[1440px] mx-auto w-full px-gutter-mobile md:px-margin py-space-xl flex flex-col gap-space-xl">
    <nav className="flex flex-wrap items-center gap-space-xs font-label-md text-label-md text-on-surface-variant" aria-label="Đường dẫn trang"><Link to="" className="hover:text-primary transition-colors">Trang chủ</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><Link to="catalog" className="hover:text-primary transition-colors">Danh mục sản phẩm</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><span className="text-on-surface font-medium">{categoryName ? String(categoryName) : 'Tất cả sản phẩm đang mở bán'}</span></nav>
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-space-lg">
      <div className="flex flex-col gap-space-xs max-w-3xl"><h1 className="font-display-lg-mobile text-display-lg-mobile md:font-headline-xl md:text-headline-xl text-on-surface tracking-tight text-balance">Bộ sưu tập giám tuyển</h1><p className="font-body-md text-body-md text-on-surface-variant">Sản phẩm mua ngay với giá cố định. Bấm tên người bán để xem cửa hàng của họ.</p></div>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <Link to="recently-viewed" className={utilityLinkCls}>
          <Icon name="history" className="text-[18px] leading-none" /><span>Sản phẩm đã xem</span>
        </Link>
        {canSave && <Link to={signed ? 'saved-searches' : 'login?next=saved-searches'} className={utilityLinkCls}>
          <Icon name="bookmark" className="text-[18px] leading-none" /><span>Tìm kiếm đã lưu</span>
        </Link>}
      </div>
    </div>
    <form className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-center bg-surface-container-low p-space-md rounded-xl shadow-md" role="search" onSubmit={(e) => { e.preventDefault(); nav({ q: text }); }}>
      <div className="lg:col-span-8 flex gap-2">
        <input aria-label="Tìm theo tên, mã sản phẩm hoặc cửa hàng" value={text} onChange={(e) => setText(e.target.value)}
          className="nx-input min-w-0 flex-1 min-h-11" placeholder="Tên, mã, cửa hàng" type="search" />
        <button type="submit" className="nx-btn-secondary min-h-11 shrink-0">Tìm</button>
      </div>
      <div className="lg:col-span-4 flex items-center justify-end gap-space-sm"><label htmlFor="sort" className="font-label-md text-label-md text-on-surface-variant shrink-0">Sắp xếp</label><div className="relative w-full sm:w-60"><select id="sort" value={sort} onChange={(e) => nav({ sort: e.target.value === 'newest' ? undefined : e.target.value })} className="nx-input w-full appearance-none bg-surface-container text-on-surface font-label-md text-label-md min-h-11 py-3 pl-3.5 pr-9 rounded-lg cursor-pointer"><option value="newest">Mới nhất</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option></select><Icon name="expand_more" className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline text-[18px]" /></div></div>
    </form>
    {hasSearchFilters(filters) && <div className="flex flex-wrap items-center gap-space-xs font-label-sm text-label-sm"><span className="text-outline py-1 mr-1">Đang lọc theo</span>
      {q && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">“{q}”<button type="button" aria-label="Bỏ lọc từ khóa" onClick={() => { setText(''); nav({ q: '' }); }} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {category && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">{String(categoryName ?? 'Danh mục')}<button type="button" aria-label="Bỏ lọc danh mục" onClick={() => nav({ category: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {(min || max) && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">Giá {min || '0'} – {max || '∞'}<button type="button" aria-label="Bỏ lọc giá" onClick={() => nav({ min: '', max: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {inStock && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface">Còn hàng<button type="button" aria-label="Bỏ lọc còn hàng" onClick={() => nav({ stock: undefined })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {maker && <span className="inline-flex min-w-0 items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface"><span className="break-words min-w-0">Nghệ nhân hoặc xưởng {maker}</span><button type="button" aria-label="Bỏ lọc nghệ nhân hoặc xưởng" onClick={() => nav({ maker: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      {period && <span className="inline-flex min-w-0 items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface"><span className="break-words min-w-0">Thời kỳ hoặc năm {period}</span><button type="button" aria-label="Bỏ lọc thời kỳ hoặc năm" onClick={() => nav({ period: '' })} className="text-outline hover:text-on-surface"><Icon name="close" className="text-[14px]" /></button></span>}
      <button type="button" className="text-primary hover:underline min-h-11 px-2" onClick={() => { setText(''); go('catalog'); }}>Xóa tất cả bộ lọc</button>
      {canSave && <Link to={signed ? savePath : 'login?next=' + encodeURIComponent(savePath)} className="nx-btn-secondary min-h-11">Lưu bộ lọc này</Link>}
    </div>}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
      <CatalogFilters key={JSON.stringify([min, max, maker, period])} category={category} categories={categories.data ?? []}
        onCategory={(id) => nav({ category: id })} min={min} max={max} maker={maker} period={period}
        onApply={(facets) => nav(facets)} inStock={inStock} onInStock={(on) => nav({ stock: on ? 1 : undefined })} />
      <div className="xl:col-span-9 flex flex-col gap-space-lg">
        <QuickBuyError quick={quick} />
        <QueryState pending={products.isPending} error={products.error} empty={!list.length} emptyText="Không có sản phẩm phù hợp bộ lọc.">
          <ProductGrid>{list.map((p) => <ProductCard key={p.id} product={p} quick={quick} />)}</ProductGrid>
        </QueryState>
        <CatalogPager page={page} count={products.data?.length ?? 0} pageSize={PAGE_SIZE} total={matches.data?.total} onPage={(n) => nav({ page: n })} />
      </div>
    </div>
  </div>;
}
