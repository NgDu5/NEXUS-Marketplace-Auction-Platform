import { Countdown } from '../../../shared/ui/Countdown';
import type { Quote } from '../types';

export function CheckoutHeader({ validQuote }: { validQuote: Quote | null }) {
  return (
    <section className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">Xác nhận đặt hàng</h1>
      {validQuote && <p className="font-label-md text-label-md text-on-surface-variant">Báo giá còn <Countdown deadline={validQuote.expiresAt} className="text-primary" /></p>}
    </section>
  );
}
