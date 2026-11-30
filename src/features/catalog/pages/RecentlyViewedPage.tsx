import { useQuery } from '@tanstack/react-query';
import { api } from '../../../shared/api/client';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { ProductCard, QuickBuyError } from '../components/ProductCard';
import { ProductGrid } from '../components/ProductGrid';
import { useQuickBuy } from '../hooks/useQuickBuy';
import { clearRecentProducts, useRecentProducts, useRecentScope } from '../recentHistory';
import type { Product } from '../types';

export function RecentlyViewedPage() {
  const scope = useRecentScope();
  const ids = useRecentProducts(scope);
  const encoded = ids.join(',');
  const products = useQuery({
    queryKey: ['recent-products', scope, encoded],
    queryFn: () => api<Product[]>('/products/recently-viewed?ids=' + encodeURIComponent(encoded)),
    enabled: !!encoded && !!scope,
  });
  const quick = useQuickBuy();
  const list = products.data ?? [];
  return <div className="max-w-[1440px] mx-auto w-full px-gutter-mobile md:px-margin py-space-xl space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-headline-lg text-headline-lg">Sản phẩm đã xem</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Lịch sử xem trên trình duyệt này.</p>
      </div>
      {!!ids.length && scope && <button type="button" className="nx-btn-secondary" onClick={() => clearRecentProducts(scope)}>Xóa lịch sử</button>}
    </header>
    <QuickBuyError quick={quick} />
    <QueryState pending={!!encoded && products.isPending} error={encoded ? products.error : null} empty={!list.length} emptyText={
      <div className="space-y-2">
        <p>{ids.length ? 'Các sản phẩm đã xem hiện không còn hiển thị.' : 'Bạn chưa xem sản phẩm nào trên trình duyệt này.'}</p>
        <Link to="catalog" className="text-primary hover:underline">Xem danh mục sản phẩm</Link>
      </div>
    }>
      <ProductGrid>{list.map((p) => <ProductCard key={p.id} product={p} quick={quick} />)}</ProductGrid>
    </QueryState>
  </div>;
}
