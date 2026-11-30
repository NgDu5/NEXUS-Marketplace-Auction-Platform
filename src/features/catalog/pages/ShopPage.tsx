import { MessageShopLink } from '../../chat/components/MessageShopLink';
import { useQuery } from '@tanstack/react-query';
import { useRoute, withQuery } from '../../../shared/lib/router';
import { PAGE_SIZE, productCountQuery, shopProductsQuery, shopQuery } from '../api';
import { CatalogPager } from '../components/CatalogPager';
import { FollowShopButton } from '../components/FollowShopButton';
import { ProductCard, QuickBuyError } from '../components/ProductCard';
import { ProductGrid } from '../components/ProductGrid';
import { useQuickBuy } from '../hooks/useQuickBuy';
import { useFollowedShops } from '../hooks/useFollowedShops';
import type { ProductSort } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { PublicReviewSection, ReviewSummaryButton } from '../../reputation/components/PublicReviewSection';

const SORTS: [ProductSort, string][] = [['newest', 'Mới nhất'], ['price_asc', 'Giá tăng dần'], ['price_desc', 'Giá giảm dần']];

/** The public page of one seller: who they are, since when they sell here and the products they have for sale. */
export function ShopPage({ id }: { id: string }) {
  const { query } = useRoute();
  const page = Math.max(0, Number(query.get('page') ?? 0) || 0);
  const sort = (SORTS.some(([k]) => k === query.get('sort')) ? query.get('sort') : 'newest') as ProductSort;
  const inStock = query.get('stock') === '1';
  const shop = useQuery(shopQuery(id));
  const products = useQuery(shopProductsQuery(id, page, sort, inStock));
  const matches = useQuery(productCountQuery({ seller: id, inStock }));
  const follows = useFollowedShops();
  const quick = useQuickBuy();
  const nav = (change: Record<string, string | number | undefined>) => go(withQuery('shops/' + id, { sort: sort === 'newest' ? undefined : sort, stock: inStock ? 1 : undefined, page: 0, ...change }));
  const list = products.data ?? [];
  const s = shop.data;
  return <QueryState pending={shop.isPending} error={shop.error}>{s && <div className="max-w-[1440px] mx-auto w-full px-gutter-mobile md:px-margin py-space-xl flex flex-col gap-space-xl">
    <nav aria-label="Đường dẫn trang" className="flex flex-wrap items-center gap-space-xs font-label-md text-label-md text-on-surface-variant"><Link to="" className="hover:text-primary">Trang chủ</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><Link to="catalog" className="hover:text-primary">Danh mục sản phẩm</Link><Icon name="chevron_right" className="text-[14px] text-outline" /><span className="text-on-surface font-medium [overflow-wrap:anywhere]">{s.name}</span></nav>
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-space-md rounded-xl bg-surface-container-low p-space-lg">
      <div className="flex items-start gap-4 min-w-0">
        <span className="size-16 shrink-0 rounded-full bg-surface-container-high text-primary flex items-center justify-center"><Icon name="storefront" className="text-[32px]" /></span>
        <div className="min-w-0"><h1 className="font-headline-lg text-headline-lg text-on-surface text-balance [overflow-wrap:anywhere]">{s.name}</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 [overflow-wrap:anywhere]">{s.seller_name !== s.name ? `Người bán: ${s.seller_name} · ` : ''}Bán trên sàn từ {new Date(s.member_since).toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })}</p>
          <ReviewSummaryButton target="shops" id={id} />
        </div>
      </div>
      <div className="flex flex-wrap md:justify-end items-center gap-4 shrink-0">
        <dl className="grid grid-cols-2 gap-x-5"><div><dt className="font-label-sm text-label-sm text-outline">Đang bán</dt><dd className="font-headline-md text-headline-md tabular-nums text-primary">{s.product_count}</dd></div><div><dt className="font-label-sm text-label-sm text-outline">Còn hàng</dt><dd className="font-headline-md text-headline-md tabular-nums">{s.in_stock_count}</dd></div></dl>
        <div className="flex flex-wrap gap-2"><MessageShopLink sellerId={id} /><FollowShopButton shop={s} follows={follows} /></div>
      </div>
    </header>
    <ErrorMessage error={follows.toggle.error ?? follows.list.error} />
    <div className="flex flex-wrap items-center justify-between gap-space-sm">
      <label className="flex cursor-pointer items-center gap-2.5 font-label-md text-label-md text-on-surface"><Checkbox checked={inStock} onChange={(e) => nav({ stock: e.target.checked ? 1 : undefined })} />Chỉ hiện sản phẩm còn hàng</label>
      <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant">Sắp xếp<select value={sort} onChange={(e) => nav({ sort: e.target.value === 'newest' ? undefined : e.target.value })} className="nx-input h-10 min-w-44">{SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select></label>
    </div>
    <QuickBuyError quick={quick} />
    <QueryState pending={products.isPending} error={products.error} empty={!list.length} emptyText="Cửa hàng chưa có sản phẩm nào đang bán.">
      <ProductGrid>{list.map((p) => <ProductCard key={p.id} product={p} quick={quick} />)}</ProductGrid>
    </QueryState>
    <CatalogPager page={page} count={list.length} pageSize={PAGE_SIZE} total={matches.data?.total} onPage={(n) => nav({ page: n })} />
    <PublicReviewSection key={id} target="shops" id={id} />
  </div>}</QueryState>;
}
