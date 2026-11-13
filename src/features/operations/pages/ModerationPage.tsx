import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { approveProduct, catalogKeys, moderationQueueQuery, rejectProduct } from '../../catalog/api';
import { attributeRows } from '../../catalog/model';
import { vnd, time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const TABS: [string, string][] = [['PENDING', 'Chờ duyệt'], ['APPROVED', 'Đã duyệt'], ['REJECTED', 'Bị từ chối']];
const LABEL: Record<string, string> = { PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối', DRAFT: 'Nháp' };

export function ModerationPage() {
  const [status, setStatus] = useState('PENDING');
  const q = useQuery(moderationQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Kiểm duyệt sản phẩm" lead="Chỉ sản phẩm đã duyệt mới hiển thị công khai. Từ chối cần nêu lý do để người bán chỉnh sửa." />
    <div className="flex gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có sản phẩm trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="moderation-queue">{rows.map((p) => <li key={p.id} className="rounded-xl bg-surface-container-low p-5 flex flex-col sm:flex-row gap-4" data-sku={p.sku_code}>
        <ProductImage src={p.main_image_ref} alt="" className="w-28 h-28 rounded-lg object-cover shrink-0" />
        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{p.title}</strong><Badge value={p.moderation_status} label={LABEL[p.moderation_status]} /></div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{p.sku_code} • {p.category_name} • {p.condition === 'USED' ? 'Đã qua sử dụng' : 'Mới'} • {vnd(p.price_amount)} • Người bán: {p.seller_name}</p>
          <p className="font-body-sm text-body-sm line-clamp-3">{p.description}</p>
          {p.estimated_value && <p className="font-body-sm text-body-sm" data-testid="estimate">Giá trị ước tính: <strong className="tabular-nums">{vnd(p.estimated_value)}</strong>{p.estimate_basis ? ' • Căn cứ: ' + p.estimate_basis : ''}</p>}
          {attributeRows(p.attributes).length > 0 && <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 font-body-sm text-body-sm" data-testid="attributes">{attributeRows(p.attributes).map(([k, v]) => <div key={k} className="flex gap-2"><dt className="text-outline">{k}:</dt><dd>{v}</dd></div>)}</dl>}
          <p className="font-label-sm text-label-sm text-outline">{p.submitted_at ? 'Gửi ' + time(p.submitted_at) : ''}{p.moderated_at ? ' • Quyết định ' + time(p.moderated_at) : ''}{p.moderation_reason ? ' • Lý do: ' + p.moderation_reason : ''}</p>
          {p.moderation_status === 'PENDING' && <div className="flex flex-wrap gap-2 items-start pt-1">
            <ActionButton icon="check" refresh={[catalogKeys.moderation]} work={() => approveProduct(p.id, '')} successText={null}>Duyệt</ActionButton>
            <ReasonAction icon="close" refresh={[catalogKeys.moderation]} work={(reason) => rejectProduct(p.id, reason)} placeholder="Lý do từ chối (người bán sẽ thấy)">Từ chối</ReasonAction>
          </div>}
        </div>
      </li>)}</ul>
    </QueryState>
  </>;
}
