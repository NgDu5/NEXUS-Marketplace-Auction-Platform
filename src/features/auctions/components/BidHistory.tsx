import type { AuctionDetail, BidLine } from '../types';
import { relativeTime, shortTime, time, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function BidHistory({ a, bids }: { a: AuctionDetail; bids: readonly BidLine[] }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-5" data-testid="bid-history">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-headline-sm text-headline-sm flex items-center gap-2">
          <Icon name="format_list_bulleted" className="text-primary" />
          Nhật ký trả giá trực tiếp
        </h2>
        <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-tertiary" />
          Polling 1,5 giây
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="nx-table w-full sm:min-w-[480px]">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Mã đấu giá viên</th>
              <th className="text-right">Mức giá ra</th>
              <th className="text-center hidden sm:table-cell">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {bids.map((b, n) => {
              const isTop1 = n === 0;
              return (
                <tr
                  key={b.sequence_number}
                  className={
                    isTop1
                      ? 'bg-gradient-to-r from-primary/15 via-primary/5 to-transparent border-l-4 border-l-primary font-medium'
                      : 'hover:bg-surface-container/40'
                  }
                >
                  <td>
                    <div className="flex flex-col">
                      <span className="text-on-surface font-medium text-[13px]">{relativeTime(b.accepted_at, a.server_time)}</span>
                      <span className="font-mono text-[11px] text-outline" title={time(b.accepted_at)}>
                        {shortTime(b.accepted_at)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {b.mine ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 font-semibold text-label-sm">
                          <Icon name="person" className="text-[14px]" />
                          Bạn
                        </span>
                      ) : (
                        <span className="text-on-surface">{b.bidder_label}</span>
                      )}
                      {isTop1 && (
                        <span className="sm:hidden inline-flex items-center gap-0.5 font-label-sm text-label-sm text-primary">
                          <Icon name="workspace_premium" className="text-[14px]" />
                          {a.status === 'WON' ? 'Thắng' : 'Dẫn đầu'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-right tabular-nums">
                    <div className="flex flex-col items-end">
                      <span className={isTop1 ? 'text-primary font-bold text-headline-sm' : 'text-on-surface font-medium'}>
                        {vnd(b.amount)}
                      </span>
                      {isTop1 && <span className="font-label-sm text-[11px] text-primary/80 uppercase tracking-wider">Top 1 cao nhất</span>}
                    </div>
                  </td>
                  <td className="text-center hidden sm:table-cell">
                    {isTop1 ? (
                      <span className="nx-chip inline-flex items-center gap-1 bg-primary/20 text-primary border border-primary/40 font-semibold shadow-sm">
                        <Icon name="workspace_premium" className="text-[16px]" />
                        {a.status === 'WON' ? 'Thắng phiên' : 'Top 1 dẫn đầu'}
                      </span>
                    ) : (
                      <span className="font-label-sm text-label-sm text-outline">Bị vượt</span>
                    )}
                  </td>
                </tr>
              );
            })}
            <tr className="opacity-75">
              <td>
                <div className="flex flex-col">
                  <span className="text-on-surface-variant text-[13px]">{relativeTime(a.starts_at, a.server_time)}</span>
                  <span className="font-mono text-[11px] text-outline">{shortTime(a.starts_at)}</span>
                </div>
              </td>
              <td className="italic text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="flag" className="text-[16px] text-outline" />
                  Hệ thống mở phiên
                </span>
              </td>
              <td className="text-right tabular-nums text-on-surface-variant">{vnd(a.starting_price)}</td>
              <td className="text-center font-label-sm text-label-sm text-outline hidden sm:table-cell">Khởi điểm</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-between font-label-sm text-label-sm text-outline">
        <span>Tổng cộng {bids.length} lượt trả giá</span>
        <span>Bước giá: {vnd(a.bid_increment)} / bước</span>
      </div>
    </section>
  );
}
