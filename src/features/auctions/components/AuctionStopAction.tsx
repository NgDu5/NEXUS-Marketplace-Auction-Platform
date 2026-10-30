import { auctionEffects } from '../api';
import { command } from '../../../shared/api/client';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

export function AuctionStopAction({ id, as }: { id: string; as: 'seller' | 'staff' }) {
  const seller = as === 'seller';
  return <ReasonAction icon="block" refresh={auctionEffects} className="nx-btn-danger h-9 px-3"
    work={(reason) => command(seller ? '/seller/auctions/' + id + '/cancel' : '/operations/auctions/' + id + '/suspend', { reason })}
    placeholder={seller ? 'Lý do hủy phiên (người đặt giá sẽ được thông báo)' : 'Lý do tạm dừng/hủy phiên (người bán và người đặt giá sẽ thấy)'} submitLabel={seller ? 'Hủy phiên' : 'Tạm dừng & hủy phiên'}>{seller ? 'Hủy phiên' : 'Tạm dừng phiên'}</ReasonAction>;
}
