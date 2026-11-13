import { auctionEffects, scheduleAuction } from '../api';
import type { SellerAuction } from '../types';
import { isPast } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { LotTerms } from './LotTerms';

export function DraftAuctionRow({ a }: { a: SellerAuction }) {
  const expired = isPast(a.ends_at);
  return (
    <article key={a.id} className="rounded-xl bg-surface-container-low p-4 flex flex-col md:flex-row md:items-center gap-4" data-draft={a.id}><ProductImage src={a.image_ref_snapshot} alt="" className="w-16 h-16 rounded-lg object-cover" /><div className="flex-1 min-w-0"><p className="font-label-lg text-label-lg truncate">{a.product_title_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{vnd(a.starting_price)} · bước {vnd(a.bid_increment)} · {time(a.starts_at)} → {time(a.ends_at)}</p>{expired && <p className="font-body-sm text-body-sm text-error flex items-center gap-1"><Icon name="schedule" className="text-[16px]" />Nháp đã quá giờ kết thúc — sửa thời gian để lên lịch.</p>}</div>
          <LotTerms a={a} />
          <div className="flex flex-wrap gap-2"><Link to={'seller/auctions/' + a.id + '/edit'} className="nx-btn-secondary h-10"><Icon name="edit" className="text-[16px]" />{expired ? 'Sửa thời gian' : 'Sửa nháp'}</Link>{!expired && <ActionButton refresh={auctionEffects} className="nx-btn h-10" icon="event_available" work={() => scheduleAuction(a.id)}>Lên lịch & giữ 1 đơn vị</ActionButton>}</div></article>
  );
}
