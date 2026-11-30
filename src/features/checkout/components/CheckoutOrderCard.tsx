import type { CartLine, Quote } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function CheckoutOrderCard({ items, sellerName, subtotal, validQuote }: { items: readonly CartLine[]; sellerName: string; subtotal: bigint; validQuote: Quote | null }) {
  const shippingCoupon = validQuote?.coupons?.find((c) => c.kind === 'FREESHIP');
  return (
          <section className="rounded-xl bg-surface-container-low overflow-hidden">
            <header className="px-6 py-4 flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center"><Icon name="storefront" /></span><div><h2 className="font-headline-sm text-headline-sm">Đơn hàng mới (1/1)</h2><p className="font-label-md text-label-md text-primary">Nhà bán: {sellerName}</p></div></div>{validQuote && <span className="nx-chip bg-tertiary/10 text-tertiary border border-tertiary/30"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />Đã báo giá</span>}</header>
            <ul className="px-6 flex flex-col gap-3">{items.map((i) => <li key={i.id} className="rounded-lg bg-surface-container p-3 flex items-center gap-4"><ProductImage src={i.main_image_ref} alt={i.title} className="w-20 h-20 rounded-lg object-cover" /><div className="flex-1 min-w-0"><p className="font-headline-sm text-headline-sm text-on-surface truncate">{i.title}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Số lượng: {i.quantity}</p></div><span className="font-headline-sm text-headline-sm text-primary tabular-nums">{vnd(big(i.price_amount) * big(i.quantity))}</span></li>)}</ul>
            <dl className="m-6 rounded-lg bg-surface-container-lowest p-4 flex flex-col gap-2 font-body-sm text-body-sm">
              <div className="flex justify-between"><dt className="text-on-surface-variant">Tiền hàng nguyên giá</dt><dd className="tabular-nums">{vnd(subtotal)}</dd></div>
              {validQuote && big(validQuote.sellerDiscount ?? 0) > 0n && <div className="flex justify-between gap-2 text-tertiary" data-testid="shop-discount-line"><dt>Mã của cửa hàng {validQuote.coupons?.find((c) => c.kind !== 'FREESHIP' && c.funded_by === 'SELLER')?.code}</dt><dd className="tabular-nums whitespace-nowrap">− {vnd(validQuote.sellerDiscount)}</dd></div>}
              {validQuote && big(validQuote.discountAmount ?? 0) > 0n && <div className="flex justify-between text-tertiary" data-testid="discount-line"><dt>Mã giảm giá {validQuote.coupons?.filter((c) => c.kind !== 'FREESHIP' && c.funded_by !== 'SELLER').map((c) => c.code).join(', ')}</dt><dd className="tabular-nums">− {vnd(validQuote.discountAmount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-on-surface-variant flex items-center gap-1.5"><Icon name="local_shipping" className="text-[16px]" />{validQuote?.mode === 'GHN' ? 'Phí Giao Hàng Nhanh' : validQuote?.mode === 'SIMULATED' ? 'Vận chuyển mô phỏng' : 'Phí vận chuyển (ước tính)'}</dt><dd className="tabular-nums">{validQuote ? vnd(validQuote.shippingFee) : 'Chờ báo giá'}</dd></div>
              {validQuote && big(validQuote.shippingDiscount ?? 0) > 0n && <div className="flex justify-between gap-2 text-tertiary" data-testid="shipping-discount-line"><dt>{shippingCoupon?.funded_by === 'SELLER' ? 'Cửa hàng hỗ trợ vận chuyển' : 'Sàn hỗ trợ vận chuyển'} {shippingCoupon?.code}</dt><dd className="tabular-nums whitespace-nowrap">− {vnd(validQuote.shippingDiscount)}</dd></div>}
              {validQuote?.mode === 'ESTIMATE' && <p className="font-label-sm text-label-sm text-on-surface-variant" data-testid="fee-estimate-note">Chưa lấy được phí từ Giao Hàng Nhanh nên đang tạm tính. Hãy chọn phường / xã theo danh mục mới trong sổ địa chỉ để có phí chính xác.</p>}
              <div className="flex justify-between items-center rounded-lg bg-surface-container px-4 py-3 mt-2"><dt className="font-label-lg text-label-lg">Tiền trả cho đơn:</dt><dd className="font-headline-md text-headline-md text-primary tabular-nums">{validQuote ? vnd(validQuote.totalAmount) : '—'}</dd></div>
            </dl>
            {validQuote && <p className="px-6 pb-5 -mt-3 font-body-sm text-body-sm text-on-surface-variant">Lấy hàng tại: {validQuote.pickup.contact_name} · {validQuote.pickup.address_line}</p>}
          </section>
  );
}
