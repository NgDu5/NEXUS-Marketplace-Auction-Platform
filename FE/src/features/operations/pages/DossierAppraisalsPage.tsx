import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { DossierContent } from '../../catalog/components/DossierPanel';
import { appraisalOutcomes, appraisalStatuses, claimAppraisal, completeAppraisal, dossierKeys, operationsAppraisals, type AppraisalOutcome, type AppraisalRequest, type AppraisalStatus } from '../../catalog/dossier';
import { time } from '../../../shared/lib/format';
import { ActionButton, ActionForm } from '../../../shared/ui/Actions';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { Pager } from '../../../shared/ui/Pager';

const statuses: AppraisalStatus[] = ['REQUESTED', 'IN_REVIEW', 'COMPLETED'];
const outcomes = Object.entries(appraisalOutcomes);
const pageSize = 20;

export function DossierAppraisalsPage() {
  const { me } = useSession();
  const [status, setStatus] = useState<AppraisalStatus>('REQUESTED');
  const [offset, setOffset] = useState(0);
  const query = useQuery(operationsAppraisals(status, offset));
  const rows = query.data ?? [];
  const switchTab = (next: AppraisalStatus) => { setStatus(next); setOffset(0); };

  return <div className="flex min-w-0 flex-col gap-4">
    <OpsHeader title="Giám định hồ sơ hiện vật" lead="Tiếp nhận hồ sơ đã công bố, kiểm tra giấy tờ và ghi kết luận cho đúng phiên bản." />
    <div role="tablist" aria-label="Trạng thái yêu cầu" className="flex flex-wrap gap-2">
      {statuses.map(value => <button key={value} type="button" role="tab" aria-selected={status === value}
        className={status === value ? 'nx-btn min-h-10' : 'nx-btn-secondary min-h-10'} onClick={() => switchTab(value)}>
        {appraisalStatuses[value]}
      </button>)}
    </div>
    <QueryState pending={query.isPending} error={query.error} onRetry={() => void query.refetch()} empty={!rows.length} emptyText="Không có yêu cầu trong mục này.">
      <ul className="grid gap-4">{rows.map(item => <AppraisalRow key={item.id} item={item} mine={!!me?.id && item.claimedBy === me.id}
        onClaimed={() => switchTab('IN_REVIEW')} onCompleted={() => switchTab('COMPLETED')} />)}</ul>
    </QueryState>
    {(offset > 0 || rows.length === pageSize) && <Pager label="Trang yêu cầu" page={offset / pageSize} hasNext={rows.length >= pageSize} disabled={query.isPending} onPage={(n) => setOffset(n * pageSize)} />}
  </div>;
}

function AppraisalRow({ item, mine, onClaimed, onCompleted }: {
  item: AppraisalRequest; mine: boolean; onClaimed: () => void; onCompleted: () => void;
}) {
  return <li className="rounded-xl bg-surface-container-low p-4 sm:p-5 min-w-0 flex flex-col gap-3" data-testid="appraisal-row">
    <div className="flex flex-wrap justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-headline-sm text-headline-sm [overflow-wrap:anywhere]">{item.productTitle}</h2>
        <p className="text-body-sm text-on-surface-variant">
          {item.categoryCode === 'CAMERAS' ? 'Nhiếp ảnh cổ điển' : 'Gốm nghệ thuật'} · Bản {item.revision} · Gửi {time(item.requestedAt)}
        </p>
      </div>
      <Link className="nx-btn-ghost min-h-10" to={'products/' + item.productId}>Xem trang sản phẩm</Link>
    </div>
    {item.dossier && <details className="rounded-lg border border-outline-variant px-3 py-2">
      <summary className="cursor-pointer min-h-8 font-label-md text-label-md">Xem bản hồ sơ đã gửi</summary>
      <div className="pt-2"><DossierContent dossier={item.dossier} productId={item.productId} /></div>
    </details>}
    {item.status === 'REQUESTED' && <div className="self-start">
      <ActionButton icon="assignment" refresh={[dossierKeys.root]} successText={null} work={async () => {
        await claimAppraisal(item.id);
        onClaimed();
      }}>Tiếp nhận yêu cầu</ActionButton>
    </div>}
    {item.status === 'IN_REVIEW' && !mine && <p className="text-body-sm text-on-surface-variant">Một nhân viên khác đang xử lý yêu cầu này.</p>}
    {item.status === 'IN_REVIEW' && mine && <ActionForm className="mt-1 max-w-2xl" label="Lưu kết luận" icon="check" refresh={[dossierKeys.root]}
      successText={null} onSubmit={async ({ outcome, note }) => {
        await completeAppraisal(item.id, outcome as AppraisalOutcome, note.trim());
        onCompleted();
      }}>
      <label className="flex flex-col gap-1">
        <span className="font-label-md text-label-md">Kết luận</span>
        <select className="nx-input min-h-11" name="outcome" defaultValue="" required>
          <option value="" disabled>Chọn kết luận</option>
          {outcomes.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-label-md text-label-md">Ghi chú công khai</span>
        <textarea className="nx-input" name="note" rows={3} maxLength={600} required aria-describedby={'appraisal-note-' + item.id} />
        <span className="text-body-sm text-on-surface-variant" id={'appraisal-note-' + item.id}>Mô tả căn cứ cho kết luận. Tránh ghi số sê-ri đầy đủ, thông tin liên hệ hoặc chi tiết giấy tờ riêng.</span>
      </label>
    </ActionForm>}
    {item.status === 'COMPLETED' && item.outcome && <div className="rounded-lg bg-surface-container p-3">
      <p className="font-label-md text-label-md">{appraisalOutcomes[item.outcome]}{item.completedAt ? ' · ' + time(item.completedAt) : ''}</p>
      <p className="text-body-sm whitespace-pre-wrap [overflow-wrap:anywhere] mt-1">{item.note}</p>
    </div>}
  </li>;
}
