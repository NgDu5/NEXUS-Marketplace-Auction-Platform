import { vnd } from '../../../shared/lib/format';
import { ESTIMATED_SHIPPING } from '../../../shared/lib/shipping';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function CartSummary({ units, subtotal, shortCount, blocked }: { units: number; subtotal: bigint; shortCount: number; blocked: boolean }) {
  return (
          <div className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4 xl:sticky xl:top-24">
            <h2 className="font-headline-md text-headline-md text-on-surface">Tóm tắt đơn hàng</h2>
            <dl className="flex flex-col gap-3 font-body-md text-body-md">
              <div className="flex justify-between"><dt className="text-on-surface-variant">Tạm tính ({units} món)</dt><dd className="text-on-surface tabular-nums">{vnd(subtotal)}</dd></div>
              
              <div className="flex justify-between"><dt className="text-on-surface-variant">Vận chuyển mô phỏng (ước tính)<span className="block font-label-sm text-label-sm text-outline">Báo giá chính thức tại checkout</span></dt><dd className="text-on-surface tabular-nums">{vnd(ESTIMATED_SHIPPING)}</dd></div>
            </dl>
            <div className="rounded-lg bg-surface-container p-4 flex items-center justify-between"><span className="font-label-md text-label-md text-on-surface">Tổng thanh toán dự kiến</span><span className="font-headline-md text-headline-md text-primary">{vnd(subtotal + ESTIMATED_SHIPPING)}</span></div>
            {shortCount > 0 && <Notice tone="warn" title="Tồn kho đã thay đổi">{shortCount} dòng hàng vượt số khả dụng hoặc ngừng bán. Hãy chỉnh số lượng trước khi đặt.</Notice>}
            <Link to="checkout" className={`nx-btn h-12 uppercase tracking-wider ${blocked ? 'pointer-events-none opacity-50' : ''}`}>Tiến hành đặt hàng<Icon name="arrow_forward" className="text-[18px]" /></Link>
          </div>
  );
}
