import { canQuickBuy, conditionLabel } from '../model';
import type { QuickBuy } from '../hooks/useQuickBuy';
import type { Product } from '../types';
import { vnd } from '../../../shared/lib/format';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function ProductCard({ product, quick }: { product: Product; quick: QuickBuy }) {
  const id = product.id;
  const available = product.available_quantity;
  const canBuy = canQuickBuy(quick.allowed(product), available);
  return (
    <article className="bg-surface rounded-2xl border border-surface-variant/60 overflow-hidden card-hover-elevate hover:border-primary/40 flex flex-col justify-between group" data-testid="product-card">
      <Link to={'products/' + id} className="block aspect-[4/3] w-full relative overflow-hidden bg-surface-container-lowest" ariaLabel={product.title}>
        <ProductImage src={product.main_image_ref} alt={product.title} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-md bg-secondary-container/70 backdrop-blur-md text-secondary border border-secondary/20 font-label-sm text-label-sm font-medium">{conditionLabel(product.condition)}</span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span className="px-2 py-0.5 rounded bg-surface-dim/80 backdrop-blur-sm">{product.category_name}</span>
          <span className={`px-2 py-0.5 rounded bg-surface-dim/80 backdrop-blur-sm font-medium ${available > 0 ? 'text-tertiary' : 'text-error'}`}>{available > 0 ? `Kho: ${String(available).padStart(2, '0')} chiếc` : 'Hết hàng'}</span>
        </div>
      </Link>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 min-w-0"><Icon name="verified" className="text-primary text-[16px]" /><span className="font-label-md text-label-md text-primary font-semibold truncate">{product.seller_name}</span></span>
        </div>
        <Link to={'products/' + id}>
          <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-200 line-clamp-1">{product.title}</h3>
        </Link>
        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 min-h-[36px]">{product.description}</p>
        <div className="flex items-baseline justify-between mt-auto pt-2">
          <span className="font-label-md text-label-md text-outline">Giá niêm yết:</span>
          <span className="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">{vnd(product.price_amount)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link to={'products/' + id} className="active-press inline-flex items-center justify-center gap-1.5 h-10 rounded bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-colors">
            <Icon name="visibility" className="text-[18px]" />Chi tiết
          </Link>
          <button
            type="button"
            disabled={!canBuy || quick.busy !== null}
            onClick={() => void quick.run(product, true)}
            className="active-press inline-flex items-center justify-center gap-1.5 h-10 rounded bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider font-bold hover:bg-primary-container transition-all shadow-sm shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
            title={!quick.allowed(product) ? 'Chỉ tài khoản Người mua mới mua được' : available > 0 ? undefined : 'Hết hàng khả dụng'}
          >
            <Icon name="shopping_bag" className="text-[18px]" />{quick.busy === id + ':buy' ? 'Đang thêm…' : 'Thêm vào giỏ'}
          </button>
        </div>
      </div>
    </article>
  );
}
export function QuickBuyError({ quick }: { quick: QuickBuy }) { return <ErrorMessage error={quick.error} className="mb-4" />; }
