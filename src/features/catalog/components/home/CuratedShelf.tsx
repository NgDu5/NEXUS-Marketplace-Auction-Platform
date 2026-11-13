import type { QuickBuy } from '../../hooks/useQuickBuy';
import type { Category, Product } from '../../types';
import { ProductCard, QuickBuyError } from '../ProductCard';
import { ProductGrid } from '../ProductGrid';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export const HOME_PRODUCTS = 6;

export function CuratedShelf({
  categories,
  category,
  onCategory,
  products,
  pending,
  error,
  quick,
}: {
  categories: readonly Category[];
  category: string;
  onCategory: (id: string) => void;
  products: readonly Product[] | undefined;
  pending: boolean;
  error: Error | null;
  quick: QuickBuy;
}) {
  return (
    <section className="w-full py-20 px-4 sm:px-6 relative z-10" id="curated-shelf">
      <div className="max-w-[1240px] mx-auto">
        {/* Header & Category Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium tracking-[0.2em] text-[#c3a47b] uppercase mb-3">
              Curated Gallery • Mua Ngay
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#f4f5f1] tracking-[-0.015em]">
              Sản Phẩm Độc Bản Tuyển Chọn
            </h2>
          </div>

          {/* Category Tabs */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-2 max-w-full no-scrollbar"
            role="tablist"
            aria-label="Danh mục sản phẩm"
          >
            {[{ id: '', name: 'Tất cả sản phẩm' }, ...categories.map((c) => ({ id: c.id, name: c.name }))].map(
              (c) => {
                const isSelected = category === c.id;
                return (
                  <button
                    key={c.id || 'all'}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onCategory(c.id)}
                    className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                      isSelected
                        ? 'bg-[#c3a47b] text-[#1c2019] shadow-md font-semibold'
                        : 'bg-white/5 hover:bg-white/15 text-white/70 hover:text-white border border-white/10'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              }
            )}
          </div>
        </div>

        <QuickBuyError quick={quick} />

        {/* Loading state */}
        {pending && (
          <div className="sylva-card-glass p-12 text-center flex flex-col items-center justify-center gap-3">
            <span className="w-8 h-8 rounded-full border-2 border-[#c3a47b] border-t-transparent animate-spin" />
            <p className="text-white/60 font-light text-sm">Đang tải bộ sưu tập…</p>
          </div>
        )}

        {/* Offline / Error / Empty state */}
        {!pending && (error || !products?.length) && (
          <div className="sylva-card-glass p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 mx-auto flex items-center justify-center text-[#c3a47b] mb-4">
              <Icon name="collections_bookmark" className="text-[24px]" />
            </div>
            <h3 className="font-serif text-2xl text-[#f4f5f1] font-normal mb-2 tracking-[-0.012em]">
              Bộ sưu tập đang chuẩn bị mở đợt mới
            </h3>
            <p className="text-white/60 text-sm max-w-md mx-auto mb-6">
              Các chuyên gia giám định của NEXUS đang xử lý hồ sơ pháp lý và kiểm định sản phẩm trước khi trưng bày.
            </p>
            <Link
              to="catalog"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium tracking-wide transition-all border border-white/10"
            >
              Mở trang danh mục lưu trữ
              <Icon name="arrow_forward" className="text-[16px]" />
            </Link>
          </div>
        )}

        {/* Product Grid */}
        {!pending && !error && (products?.length ?? 0) > 0 && (
          <>
            <ProductGrid>
              {products?.slice(0, HOME_PRODUCTS).map((p) => (
                <ProductCard key={p.id} product={p} quick={quick} />
              ))}
            </ProductGrid>

            <div className="mt-12 flex justify-center">
              <Link
                to="catalog"
                className="sylva-btn-liquid !h-12 !px-8 text-xs flex items-center gap-2"
              >
                <span>Xem toàn bộ sưu tập độc bản</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
