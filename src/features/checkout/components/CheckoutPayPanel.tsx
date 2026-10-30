import type { PendingCheckout } from '../hooks/usePendingCheckout';
import type { Quote } from '../types';
import { vnd } from '../../../shared/lib/format';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function CheckoutPayPanel({ validQuote, subtotal, error, busy, p, missing, getQuote, placeOrder }: {
  validQuote: Quote | null; subtotal: bigint; error: Error | null; busy: 'quote' | 'order' | null; p: PendingCheckout; missing: boolean; getQuote: () => Promise<void>; placeOrder: () => Promise<void>;
}) {
  return (
          <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4 xl:sticky xl:top-24">
            <h2 className="font-headline-md text-headline-md">Thanh toán đơn</h2>
            <div className="rounded-xl bg-surface-container-lowest p-5"><p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Tổng thanh toán cần trả</p><p className="font-headline-xl text-headline-xl text-primary tabular-nums mt-1">{validQuote ? vnd(validQuote.totalAmount) : vnd(subtotal)}</p><p className="font-label-sm text-label-sm text-outline">{validQuote ? 'VNĐ · đã gồm cước mô phỏng (máy chủ tính)' : 'Tạm tính chưa gồm cước — hãy lấy báo giá'}</p></div>
            <ErrorMessage error={error} />
            {!validQuote ? <button type="button" className="nx-btn h-12 uppercase tracking-wider" disabled={busy !== null || !!p.op || missing} onClick={() => void getQuote()}><Icon name="request_quote" className="text-[18px]" />{busy === 'quote' ? 'Đang báo giá…' : 'Kiểm tra giá & nhận báo cước'}</button>
              : <button type="button" className="nx-btn h-12 uppercase tracking-wider" disabled={busy !== null || !!p.op} onClick={() => void placeOrder()} data-testid="place-order"><Icon name="shopping_cart_checkout" className="text-[18px]" />{busy === 'order' ? 'Đang đặt đơn…' : `Đặt đơn & giữ hàng (${vnd(validQuote.totalAmount)})`}</button>}
          </section>
  );
}
