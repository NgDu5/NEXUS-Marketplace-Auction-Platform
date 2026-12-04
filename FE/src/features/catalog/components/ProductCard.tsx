import { canQuickBuy, conditionLabel } from '../model';
import type { QuickBuy } from '../hooks/useQuickBuy';
import type { Product } from '../types';
import { vnd } from '../../../shared/lib/format';
import { flyToCart } from '../../../shared/lib/flyToCart';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function ProductCard({ product, quick }: { product: Product; quick: QuickBuy }) {
  const id = product.id;
  const available = product.available_quantity;
  const canBuy = canQuickBuy(quick.allowed(product), available);

  return (
    <article
      className="sylva-card-glass p-4 sm:p-5 flex flex-col justify-between group relative overflow-hidden"
      data-testid="product-card"
    >
      {/* Photo Portal Window */}
      <Link
        to={'products/' + id}
        className="block aspect-[4/3] w-full relative rounded-[24px] overflow-hidden bg-black/40 mb-4"
        ariaLabel={product.title}
      >
        <ProductImage
          src={product.main_image_ref}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
        />
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-white/90 border border-white/10 text-[11px] font-medium">
            {conditionLabel(product.condition)}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-[11px]">
          <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[#dbc39c]">
            {product.category_name}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full backdrop-blur-md ${
              available > 0 ? 'bg-[#c3a47b]/20 text-[#dbc39c]' : 'bg-red-900/40 text-red-200'
            }`}
          >
            {available > 0 ? `Còn ${String(available).padStart(2, '0')} chiếc` : 'Đã bán'}
          </span>
        </div>
      </Link>

      {/* Artifact Details */}
      <div className="flex flex-col flex-1 justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#c3a47b] mb-1">
            <Icon name="verified" className="text-[14px]" />
            <Link to={'shops/' + product.seller_id} className="font-medium truncate hover:underline focus-visible:outline-2 focus-visible:outline-[#dbc39c]" ariaLabel={`Xem cửa hàng ${product.seller_name}`}>{product.seller_name}</Link>
          </div>
          <Link to={'products/' + id}>
            <h3 className="font-serif text-2xl text-[#f4f5f1] group-hover:text-[#dbc39c] transition-colors line-clamp-1 font-normal leading-snug">
              {product.title}
            </h3>
          </Link>
          <p className="text-white/50 text-xs line-clamp-2 mt-1 leading-relaxed min-h-[32px]">
            {product.description}
          </p>
        </div>

        {/* Pricing & Actions */}
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-[11px] text-white/50 uppercase tracking-wider">Giá niêm yết</span>
            <span className="font-serif text-xl sm:text-2xl text-[#f4f5f1] font-medium">
              {vnd(product.price_amount)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!canBuy || quick.busy !== null}
              onClick={(e) => { const card = e.currentTarget.closest('[data-testid="product-card"]'); void quick.run(product, false).then((ok) => { if (ok) flyToCart(card?.querySelector('img'), product.main_image_ref); }); }}
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-full bg-white/5 hover:bg-white/15 text-white/90 text-xs font-medium border border-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={!quick.allowed(product) ? 'Chỉ tài khoản Người mua mới mua được' : available > 0 ? undefined : 'Hết hàng khả dụng'}
            >
              <Icon name="add_shopping_cart" className="text-[16px]" />
              {quick.busy === id + ':cart' ? 'Đang thêm…' : 'Thêm vào giỏ'}
            </button>
            <button
              type="button"
              disabled={!canBuy || quick.busy !== null}
              onClick={() => void quick.run(product, true)}
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-full bg-[#c3a47b] text-[#1c2019] text-xs font-semibold hover:bg-[#dbc39c] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              title={
                !quick.allowed(product)
                  ? 'Chỉ tài khoản Người mua mới mua được'
                  : available > 0
                  ? undefined
                  : 'Hết hàng khả dụng'
              }
            >
              <Icon name="shopping_bag" className="text-[16px]" />
              {quick.busy === id + ':buy' ? 'Đang thêm…' : 'Mua ngay'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function QuickBuyError({ quick }: { quick: QuickBuy }) {
  return <ErrorMessage error={quick.error} className="mb-4" />;
}
