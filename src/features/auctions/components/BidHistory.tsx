import type { AuctionDetail, BidLine } from '../types';
import { shortTime, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function BidHistory({ a, bids }: { a: AuctionDetail; bids: readonly BidLine[] }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-5" data-testid="bid-history"><div className="flex items-center justify-between mb-3"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="format_list_bulleted" className="text-primary" />Nhật ký trả giá trực tiếp</h2><span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-tertiary" />Polling 1,5 giây</span></div>
          <div className="overflow-x-auto"><table className="nx-table w-full sm:min-w-[480px]"><thead><tr><th>Thời gian</th><th>Mã đấu giá viên</th><th className="text-right">Mức giá ra</th><th className="text-center hidden sm:table-cell">Trạng thái</th></tr></thead><tbody>
            {bids.map((b, n) => <tr key={b.sequence_number} className={n === 0 ? 'bg-primary/5' : ''}><td className="font-mono text-[12px] text-on-surface-variant">{shortTime(b.accepted_at)}</td><td className={b.mine ? 'text-primary font-semibold' : ''}>{b.mine ? 'Bạn' : b.bidder_label}{n === 0 && <span className="sm:hidden block font-label-sm text-label-sm text-primary">{a.status === 'WON' ? 'Thắng' : 'Dẫn đầu'}</span>}</td><td className={`text-right tabular-nums ${n === 0 ? 'text-primary font-semibold' : ''}`}>{vnd(b.amount)}</td><td className="text-center hidden sm:table-cell">{n === 0 ? <span className="nx-chip bg-primary/20 text-primary">{a.status === 'WON' ? 'Thắng' : 'Dẫn đầu hiện tại'}</span> : <span className="font-label-sm text-label-sm text-outline">Bị vượt</span>}</td></tr>)}
            <tr><td className="font-mono text-[12px] text-outline">{shortTime(a.starts_at)}</td><td className="italic text-on-surface-variant">Hệ thống mở phiên</td><td className="text-right tabular-nums">{vnd(a.starting_price)}</td><td className="text-center font-label-sm text-label-sm text-outline hidden sm:table-cell">Khởi điểm</td></tr>
          </tbody></table></div>
          <div className="mt-3 flex justify-between font-label-sm text-label-sm text-outline"><span>Tổng cộng {bids.length} lượt trả giá</span><span>Bước giá: {vnd(a.bid_increment)} / bước</span></div></section>
  );
}
