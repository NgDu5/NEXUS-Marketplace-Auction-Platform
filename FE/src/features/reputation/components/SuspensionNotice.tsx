import type { Suspension } from '../types';
import { BLOCK_DAYS } from '../model';
import { time } from '../../../shared/lib/format';
import { Countdown } from '../../../shared/ui/Countdown';
import { Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function SuspensionNotice({ s, serverTime, compact = false }: { s: Suspension; serverTime?: string; compact?: boolean }) {
  return <Notice tone="error" title="Bạn đang bị khóa đặt giá mới">
    <span className="flex flex-col gap-1" data-testid="suspension-notice">
      <span>Khóa {BLOCK_DAYS} ngày vì có 3 lần quá hạn thanh toán trong 30 ngày. Còn <Countdown deadline={s.blocked_until} serverTime={serverTime} className="font-semibold" /> (đến {time(s.blocked_until)}).</span>
      <span>Bạn vẫn xem phiên và thanh toán các đơn thắng cũ bình thường.</span>
      {!compact && <span className="flex flex-wrap gap-3 mt-1"><Link to="auction-wins" className="nx-btn-secondary h-10">Thanh toán đơn thắng</Link><Link to="reputation" className="nx-btn-secondary h-10">Xem chi tiết uy tín</Link></span>}
    </span>
  </Notice>;
}
