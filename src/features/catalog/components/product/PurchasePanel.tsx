import type { Auction } from '../../../auctions/types';
import type { PurchaseState } from '../../hooks/useProductPurchase';
import type { Product } from '../../types';
import { vnd } from '../../../../shared/lib/format';
import { ESTIMATED_SHIPPING } from '../../../../shared/lib/shipping';
import { ErrorMessage, Notice } from '../../../../shared/ui/Feedback';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export function PurchasePanel({ p, id, live, purchase }: { p: Product; id: string; live: Auction | undefined; purchase: PurchaseState }) {
  const { me, mayBuy, own, canBuy, available, qty, setQty, subtotal, busy, error, added, add } = purchase;
  return (
      <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-6 flex flex-col gap-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between"><div className="flex gap-2"><span className="nx-chip bg-tertiary/10 text-tertiary border border-tertiary/30"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />Đang bán</span>{p.auction_enabled === true && <span className="nx-chip bg-surface-container-highest text-on-surface-variant">Cho phép đấu giá</span>}</div></div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">{p.title}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">{p.description}</p>
        <div className="rounded-lg bg-surface-container-lowest p-4 flex flex-col gap-3 border border-outline-variant/30">
          <div className="flex justify-between font-body-md text-body-md"><span className="text-on-surface-variant">Giá niêm yết × {qty}</span><span className="text-on-surface">{vnd(subtotal)}</span></div>
          <div className="flex justify-between font-body-md text-body-md border-t border-outline-variant/30 pt-3"><span className="text-on-surface-variant flex items-center gap-1.5"><Icon name="local_shipping" className="text-[16px]" />Vận chuyển mô phỏng (ước tính)</span><span className="text-on-surface">{vnd(ESTIMATED_SHIPPING)}</span></div>
          <div className="rounded-lg bg-surface-container p-3 flex items-center justify-between"><div><p className="font-label-md text-label-md text-on-surface uppercase">Tổng thanh toán dự kiến</p><p className="font-body-sm text-body-sm text-outline">Tổng chính thức do máy chủ báo giá khi checkout</p></div><span className="font-headline-md text-headline-md text-primary tabular-nums whitespace-nowrap">{vnd(subtotal + ESTIMATED_SHIPPING)}</span></div>
        </div>
        {canBuy && <label className="flex items-center justify-between gap-3 font-label-md text-label-md text-on-surface-variant">Số lượng<span className="flex items-center rounded-lg border border-outline-variant overflow-hidden"><button type="button" aria-label="Giảm" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="remove" /></button><input aria-label="Số lượng" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(available, Number(e.target.value.replace(/\D/g, '')) || 1)))} className="w-14 h-10 text-center bg-transparent text-on-surface focus:outline-none" /><button type="button" aria-label="Tăng" disabled={qty >= available} onClick={() => setQty(qty + 1)} className="w-10 h-10 hover:bg-surface-container-high disabled:opacity-40"><Icon name="add" /></button></span></label>}
        <ErrorMessage error={error} />
        {added && <Notice tone="ok">Đã thêm vào giỏ (giỏ không giữ hàng). <Link to="cart" className="text-primary hover:underline">Mở giỏ hàng</Link></Notice>}
        {!me ? <Link to={'login?next=' + encodeURIComponent('products/' + id)} className="nx-btn w-full h-12">Đăng nhập để mua</Link>
          : own ? <Notice tone="info">Đây là sản phẩm của bạn — người bán không được mua hàng của chính mình.</Notice>
          : !mayBuy ? <Notice tone="info">Tài khoản hiện tại không có quyền mua hàng.</Notice>
          : !p.fixed_sale_enabled ? <Notice tone="info" title="Chỉ bán qua đấu giá">Sản phẩm này không bán giá cố định. Hãy xem mục <Link to="auctions" className="text-primary hover:underline">Phiên đấu giá</Link>.</Notice>
          : <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button" disabled={!canBuy || busy !== null} onClick={() => add(true)} className="nx-btn h-12 uppercase tracking-wider"><Icon name="shopping_bag" className="text-[18px]" />{busy === 'buy' ? 'Đang xử lý…' : available > 0 ? 'Thêm và đến giỏ' : 'Hết hàng'}</button>
            <button type="button" disabled={!canBuy || busy !== null} onClick={() => add(false)} className="nx-btn-secondary h-12 uppercase tracking-wider"><Icon name="add_shopping_cart" className="text-[18px]" />{busy === 'cart' ? 'Đang thêm…' : 'Thêm vào giỏ'}</button>
          </div>}
        {live && <Link to={'auctions/' + live.id} className="flex items-center justify-between gap-2 p-3 rounded-lg border border-secondary/40 bg-secondary-container/20 font-label-md text-label-md text-secondary"><span className="flex items-center gap-2"><Icon name="gavel" className="text-[18px]" />Sản phẩm đang có phiên đấu giá</span><Icon name="arrow_forward" className="text-[18px]" /></Link>}
      </div>

  );
}
