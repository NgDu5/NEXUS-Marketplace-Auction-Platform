import type { PendingCheckout } from '../hooks/usePendingCheckout';
import type { Quote } from '../types';
import { vnd } from '../../../shared/lib/format';

export function CheckoutStickyBar({ validQuote, subtotal, busy, p, getQuote, placeOrder }: {
  validQuote: Quote | null; subtotal: bigint; busy: 'quote' | 'order' | null; p: PendingCheckout; getQuote: () => Promise<void>; placeOrder: () => Promise<void>;
}) {
  return (
      <div className="xl:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-xl border-t border-outline-variant/40 px-4 py-3 flex items-center justify-between gap-3"><div><p className="font-label-sm text-label-sm text-outline">{validQuote ? 'Tổng (máy chủ)' : 'Tạm tính'}</p><p className="font-headline-sm text-headline-sm text-primary">{validQuote ? vnd(validQuote.totalAmount) : vnd(subtotal)}</p></div>{validQuote ? <button type="button" className="nx-btn h-11" disabled={busy !== null || !!p.op} onClick={() => void placeOrder()}>Đặt đơn</button> : <button type="button" className="nx-btn h-11" disabled={busy !== null || !!p.op} onClick={() => void getQuote()}>Báo giá</button>}</div>
  );
}
