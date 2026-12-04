import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { applicationQueueQuery } from '../../identity/sellerApplications';
import { ApplicationReview } from '../components/ApplicationReview';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const TABS: [string, string][] = [['SUBMITTED', 'Chờ duyệt'], ['APPROVED', 'Đã duyệt'], ['REJECTED', 'Bị từ chối']];

export function SellerApplicationsPage() {
  const [status, setStatus] = useState('SUBMITTED');
  const q = useQuery(applicationQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Duyệt hồ sơ đăng ký bán hàng" lead="Đối chiếu từng thông tin với ảnh giấy tờ, ảnh cửa hàng rồi mới duyệt. Hồ sơ thiếu ảnh không duyệt được; từ chối thì ghi lý do." />
    <div className="flex gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có hồ sơ trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="application-queue">{rows.map((r) => <ApplicationReview key={r.application.id} row={r} />)}</ul>
    </QueryState>
  </>;
}
