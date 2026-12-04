import type { AuctionDetail } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Countdown } from '../../../shared/ui/Countdown';
import { Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function EndedBanner({ a, mine }: { a: AuctionDetail; mine: boolean }) {
  if (a.status === 'NO_BIDS') return <Notice tone="info" title="Phiên kết thúc không có lượt đặt giá">Đơn vị hàng giữ cho phiên đã được nhả về khả dụng; không tạo đơn.{a.auto_relist_remaining > 0 ? ' Sản phẩm sẽ được tự đăng lại vào phiên chung kế tiếp.' : ''}</Notice>;
  if (a.status === 'RESERVE_NOT_MET') return <Notice tone="info" title="Phiên kết thúc nhưng chưa đạt giá sàn">Giá cao nhất thấp hơn giá sàn của người bán nên không bán; người đặt giá không phải mua. Đơn vị hàng giữ cho phiên đã được nhả về khả dụng.{a.auto_relist_remaining > 0 ? ' Sản phẩm sẽ được tự đăng lại vào phiên chung kế tiếp.' : ''}</Notice>;
  if (a.status === 'PAYMENT_EXPIRED') return <Notice tone="error" title="Người thắng quá hạn thanh toán">Đơn kết quả bị hủy sau khi xác minh không thu được tiền; hàng được nhả một lần. Không chuyển cho người trả giá kế tiếp.</Notice>;
  if (a.status === 'WON') return a.order_id ? <Notice tone="ok" title="Phiên đã chốt — bạn có quyền xem đơn kết quả"><span className="flex flex-wrap items-center gap-3">Hạn thanh toán: <Countdown deadline={a.winner_payment_due_at} className="text-primary" /><Link to={'orders/' + a.order_id} className="nx-btn h-9 px-3">Mở đơn kết quả</Link></span></Notice>
    : <Notice tone="info" title="Phiên đã chốt người thắng">{mine ? 'Bạn đã tham gia nhưng không phải người trả giá cao nhất.' : 'Đơn kết quả chỉ hiển thị cho người thắng, người bán và vận hành.'} Giá chốt: {vnd(a.highest_amount)}.</Notice>;
  return null;
}
