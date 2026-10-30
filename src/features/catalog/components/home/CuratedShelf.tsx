import type { QuickBuy } from '../../hooks/useQuickBuy';
import type { Category, Product } from '../../types';
import { ProductCard, QuickBuyError } from '../ProductCard';
import { ProductGrid } from '../ProductGrid';
import { QueryState } from '../../../../shared/ui/Feedback';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export const HOME_PRODUCTS = 6;

export function CuratedShelf({ categories, category, onCategory, products, pending, error, quick }: {
  categories: readonly Category[]; category: string; onCategory: (id: string) => void; products: readonly Product[] | undefined; pending: boolean; error: Error | null; quick: QuickBuy;
}) {
  return (
    <section className="w-full py-16 bg-surface-container-lowest relative">
      <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-surface-variant/40">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-primary font-semibold block">Tuyển tập chọn lọc</span>
            <h2 className="font-headline-md text-headline-md md:font-headline-lg md:text-headline-lg text-on-surface mt-1">Tác phẩm độc bản mua ngay</h2>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full" role="tablist" aria-label="Danh mục">
            {[{ id: '', name: 'Tất cả' }, ...categories.map((c) => ({ id: c.id, name: c.name }))].map((c) => (
              <button
                key={c.id || 'all'}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                onClick={() => onCategory(c.id)}
                className={`active-press px-4 py-2 rounded-full font-label-md text-label-md uppercase tracking-wider font-semibold whitespace-nowrap transition-all duration-200 ${
                  category === c.id
                    ? 'bg-primary text-on-primary shadow-md shadow-primary/10'
                    : 'bg-surface-container-low hover:bg-surface-container hover:text-on-surface text-on-surface-variant border border-surface-variant/40 hover:border-primary/30'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <QuickBuyError quick={quick} />
        <QueryState pending={pending} error={error} empty={!products?.length}>
          <ProductGrid>{products?.slice(0, HOME_PRODUCTS).map((p) => <ProductCard key={p.id} product={p} quick={quick} />)}</ProductGrid>
          <div className="mt-10 flex justify-center">
            <Link
              to="catalog"
              className="group active-press inline-flex items-center gap-2.5 px-7 h-12 rounded border border-outline-variant text-on-surface font-label-lg text-label-lg hover:border-primary hover:text-primary transition-all duration-200"
            >
              Xem toàn bộ bộ sưu tập
              <Icon name="arrow_forward" className="text-[18px] transition-transform duration-200 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </QueryState>
      </div>
    </section>
  );
}
