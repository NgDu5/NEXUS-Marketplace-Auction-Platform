import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reconciliationQuery } from '../api';
import { ExceptionItem } from '../components/ExceptionItem';
import { ExceptionLanes } from '../components/ExceptionLanes';
import type { ReconciliationKind } from '../types';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { Pager } from '../../../shared/ui/Pager';

export function OperationsPage() {
  const [kind, setKind] = useState<ReconciliationKind>('all');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const queue = useQuery(reconciliationQuery(kind, search, page));
  const rows = queue.data?.rows ?? [];
  return <>
    <OpsHeader title="Hàng đợi đối soát" lead="Kiểm tra thanh toán, vận chuyển và hồ sơ quá hạn. Việc quá hạn được hiển thị trước." />
    <div className="space-y-4 pb-4">
      <ExceptionLanes kind={kind} setKind={(value) => { setKind(value); setPage(0); }} />
      <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
        event.preventDefault();
        setSearch(input.trim());
        setPage(0);
      }}>
        <label className="nx-label min-w-0 flex-1 sm:max-w-xs">Mã đơn hàng
          <input type="search" className="nx-input h-11" value={input} maxLength={80} onChange={(event) => setInput(event.target.value)} />
        </label>
        <button className="nx-btn-secondary min-h-11" type="submit">Tìm đơn</button>
        {search && <button className="nx-btn-ghost min-h-11" type="button" onClick={() => { setInput(''); setSearch(''); setPage(0); }}>Xóa tìm kiếm</button>}
      </form>
    </div>
    <QueryState pending={queue.isPending} error={queue.error} onRetry={() => void queue.refetch()} empty={!rows.length} emptyText={search ? 'Không tìm thấy việc cần xử lý cho mã đơn này.' : 'Không có việc cần xử lý trong nhóm này.'}>
      <ul className="flex flex-col gap-3">{rows.map((row) => <ExceptionItem key={row.kind + ':' + (row.case_id ?? row.order_id)} row={row} now={queue.dataUpdatedAt} />)}</ul>
    </QueryState>
    {(page > 0 || queue.data?.has_more) && <Pager label="Trang hàng đợi" className="mt-4 justify-end" page={page} hasNext={!!queue.data?.has_more} disabled={queue.isPending} onPage={setPage} />}
  </>;
}
