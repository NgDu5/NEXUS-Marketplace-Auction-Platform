import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { APPLICANT_TYPE, APPLICATION_STATUS, applicationQueueQuery, approveApplication, rejectApplication, sellerKeys } from '../../identity/sellerApplications';
import { time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const TABS: [string, string][] = [['SUBMITTED', 'Chờ duyệt'], ['APPROVED', 'Đã duyệt'], ['REJECTED', 'Bị từ chối']];

export function SellerApplicationsPage() {
  const [status, setStatus] = useState('SUBMITTED');
  const q = useQuery(applicationQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Duyệt hồ sơ đăng ký bán hàng" lead="Kiểm tra thông tin người đăng ký rồi duyệt hoặc từ chối kèm lý do." />
    <div className="flex gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có hồ sơ trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="application-queue">{rows.map((r) => { const a = r.application; return <li key={a.id} className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-2" data-shop={a.shop_name}>
        <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{a.shop_name}</strong><Badge value={a.status} label={APPLICATION_STATUS[a.status]} /><span className="nx-chip">{APPLICANT_TYPE[a.applicant_type]}</span></div>
        <p className="font-body-sm text-body-sm">Người đăng ký: {r.applicant_name} • {r.applicant_email}</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant">Liên hệ: {a.contact_name} • {a.contact_phone} • Lấy hàng: {a.pickup_address}</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{a.legal_name ? a.legal_name + ' • ' : ''}{a.tax_code ? 'MST ' + a.tax_code + ' • ' : ''}{a.identity_number_masked ? 'CCCD ' + a.identity_number_masked + ' • ' : ''}Ngân hàng: {a.payout_bank} • {a.payout_account_name} • {a.payout_account_masked}</p>
        {a.note && <p className="font-body-sm text-body-sm">Ghi chú: {a.note}</p>}
        <p className="font-label-sm text-label-sm text-outline">Gửi {time(a.submitted_at)}{a.decided_at ? ' • Quyết định ' + time(a.decided_at) : ''}{a.decision_reason ? ' • Lý do: ' + a.decision_reason : ''}</p>
        {a.status === 'SUBMITTED' && <div className="flex flex-wrap gap-2 items-start pt-1">
          <ActionButton icon="check" refresh={[sellerKeys.queue]} work={() => approveApplication(a.id)} confirm="Duyệt hồ sơ và cấp quyền người bán?" successText={null}>Duyệt</ActionButton>
          <ReasonAction icon="close" refresh={[sellerKeys.queue]} work={(reason) => rejectApplication(a.id, reason)} placeholder="Lý do từ chối (người đăng ký sẽ thấy)">Từ chối</ReasonAction>
        </div>}
      </li>; })}</ul>
    </QueryState>
  </>;
}
