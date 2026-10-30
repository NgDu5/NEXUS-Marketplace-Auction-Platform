import { vnd } from '../../../shared/lib/format';
import { ESTIMATED_SHIPPING } from '../../../shared/lib/shipping';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function CartCheckoutBar({ subtotal, blocked }: { subtotal: bigint; blocked: boolean }) {
  return (
      <div className="xl:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-xl border-t border-outline-variant/40 px-4 py-3 flex items-center justify-between gap-3"><div><p className="font-label-sm text-label-sm text-outline">Tổng dự kiến</p><p className="font-headline-sm text-headline-sm text-primary">{vnd(subtotal + ESTIMATED_SHIPPING)}</p></div><Link to="checkout" className={`nx-btn h-11 ${blocked ? 'pointer-events-none opacity-50' : ''}`}>Đặt hàng<Icon name="arrow_forward" className="text-[18px]" /></Link></div>
  );
}
