import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { time } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { unfollowAuction, watchKeys, watchedAuctionsQuery } from '../watch';
import { Pager } from '../../../shared/ui/Pager';

export function WatchedAuctionsPage() {
  const [page, setPage] = useState(0);
  const watched = useQuery(watchedAuctionsQuery(page));
  const action = useAction([watchKeys.all]);
  const rows = watched.data ?? [];
  return <>
    <OpsHeader title="Phiên đang theo dõi" />
    <ErrorMessage error={action.error} />
    <QueryState pending={watched.isPending} error={watched.error} empty={!rows.length}
      emptyText={page === 0 ? 'Chưa có phiên nào. Mở một phiên đấu giá để theo dõi.' : 'Trang này không còn phiên nào.'}>
      <ul className="divide-y divide-outline-variant rounded-xl border border-outline-variant">
        {rows.map((lot) => {
          const detail = lot.status === 'SCHEDULED' ? 'Mở ' + time(lot.starts_at)
            : lot.status === 'ACTIVE' ? 'Kết thúc ' + time(lot.ends_at)
            : lot.status === 'CANCELLED' ? 'Đã dừng' : 'Đã kết thúc';
          return <li key={lot.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <Link to={'auctions/' + lot.id} className="font-medium text-primary break-words hover:underline">{lot.title}</Link>
              <p className="mt-1 text-sm text-on-surface-variant">{detail}
                {lot.remind && ['SCHEDULED', 'ACTIVE'].includes(lot.status) ? ' · Đã bật nhắc' : ''}</p>
            </div>
            <button type="button" className="nx-btn-ghost min-h-11" disabled={action.isPending}
              aria-label={`Bỏ theo dõi ${lot.title}`}
              onClick={() => action.mutate(() => unfollowAuction(lot.id))}>Bỏ theo dõi</button>
          </li>;
        })}
      </ul>
    </QueryState>
    <div className="mt-4 flex flex-wrap justify-between gap-3">
      <Link to="auctions" className="nx-btn-secondary min-h-11">Xem phiên đấu giá</Link>
      {(page > 0 || rows.length === 30) && <Pager page={page} hasNext={rows.length === 30} onPage={setPage} />}
    </div>
  </>;
}
