import { useId } from 'react';
import type { Auction } from '../../../auctions/types';
import { ReviewSummaryButton } from '../../../reputation/components/PublicReviewSection';
import type { PurchaseState } from '../../hooks/useProductPurchase';
import type { Product } from '../../types';
import { PriceBox } from './PriceBox';
import { MessageShopLink } from '../../../chat/components/MessageShopLink';
import { ErrorMessage, Notice } from '../../../../shared/ui/Feedback';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export function PurchasePanel({ p, id, live, purchase }: { p: Product; id: string; live: Auction | undefined; purchase: PurchaseState }) {
  const quantityId = useId();
  const { me, mayBuy, own, canBuy, available, qty, setQty, subtotal, busy, error, added, add } = purchase;
  return (
      <div className="lg:col-span-5 min-w-0 bg-surface-container-low rounded-xl p-4 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between"><div className="flex gap-2"><span className="nx-chip bg-tertiary/10 text-tertiary border border-tertiary/30"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />Đang bán</span>{p.auction_enabled === true && <span className="nx-chip bg-surface-container-highest text-on-surface-variant">Cho phép đấu giá</span>}</div></div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface [overflow-wrap:anywhere]">{p.title}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant flex flex-wrap items-center gap-1.5 min-w-0 -mt-2"><Icon name="storefront" className="text-[18px]" />Bán bởi <Link to={'shops/' + p.seller_id} className="text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary [overflow-wrap:anywhere]">{p.seller_name}</Link></p>
        <MessageShopLink sellerId={p.seller_id} />
        <ReviewSummaryButton target="products" id={id} />
        <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-wrap [overflow-wrap:anywhere]">{p.description}</p>
        <PriceBox productId={id} qty={qty} subtotal={subtotal} askCarrier={canBuy} />
        {canBuy && <div className="flex flex-wrap items-center justify-between gap-3 font-label-md text-label-md text-on-surface-variant">
          <label htmlFor={quantityId}>Số lượng mua</label>
          <span className="flex items-center rounded-lg border border-outline-variant overflow-hidden">
            <button type="button" aria-label="Giảm số lượng" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="remove" /></button>
            <input id={quantityId} inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(available, Number(e.target.value.replace(/\D/g, '')) || 1)))} className="w-14 h-10 text-center bg-transparent text-on-surface" />
            <button type="button" aria-label="Tăng số lượng" disabled={qty >= available} onClick={() => setQty(qty + 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="add" /></button>
          </span>
        </div>}
        <ErrorMessage error={error} />
        {added && <Notice tone="ok">Đã thêm vào giỏ (giỏ không giữ hàng). <Link to="cart" className="text-primary hover:underline">Mở giỏ hàng</Link></Notice>}
        {!me ? <Link to={'login?next=' + encodeURIComponent('products/' + id)} className="nx-btn w-full h-12">Đăng nhập để mua</Link>
          : own ? <Notice tone="info">Đây là sản phẩm của bạn — người bán không được mua hàng của chính mình.</Notice>
          : !mayBuy ? <Notice tone="info">Tài khoản hiện tại không có quyền mua hàng.</Notice>
          : !p.fixed_sale_enabled ? <Notice tone="info" title="Chỉ bán qua đấu giá">Sản phẩm này không bán giá cố định. Hãy xem mục <Link to="auctions" className="text-primary hover:underline">Phiên đấu giá</Link>.</Notice>
          : <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button" disabled={!canBuy || busy !== null} onClick={() => add(true)} className="nx-btn h-12 uppercase tracking-wider"><Icon name="shopping_bag" className="text-[18px]" />{busy === 'buy' ? 'Đang xử lý…' : available > 0 ? 'Mua ngay' : 'Hết hàng'}</button>
            <button type="button" disabled={!canBuy || busy !== null} onClick={(e) => add(false, e.currentTarget)} className="nx-btn-secondary h-12 uppercase tracking-wider"><Icon name="add_shopping_cart" className="text-[18px]" />{busy === 'cart' ? 'Đang thêm…' : 'Thêm vào giỏ'}</button>
          </div>}
        {live && <Link to={'auctions/' + live.id} className="flex items-center justify-between gap-2 p-3 rounded-lg border border-secondary/40 bg-secondary-container/20 font-label-md text-label-md text-secondary"><span className="flex items-center gap-2"><Icon name="gavel" className="text-[18px]" />Sản phẩm đang có phiên đấu giá</span><Icon name="arrow_forward" className="text-[18px]" /></Link>}
      </div>

  );
}
