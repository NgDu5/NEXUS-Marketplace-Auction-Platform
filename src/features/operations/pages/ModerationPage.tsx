import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { approveProduct, catalogKeys, moderationQueueQuery, rejectProduct } from '../../catalog/api';
import { attributeRows } from '../../catalog/model';
import { DocumentPhotos } from '../../catalog/components/DocumentPhotos';
import { ModerationDossierPanel } from '../../catalog/components/DossierPanel';
import { supportsDossier } from '../../catalog/dossier';
import { vnd, time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { ReasonAction } from '../../../shared/ui/ReasonAction';
import type { ModerationRow } from '../../catalog/types';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { isHighPrice } from '../../../shared/lib/price';

const TABS: [string, string][] = [['PENDING', 'Chờ duyệt'], ['APPROVED', 'Đã duyệt'], ['REJECTED', 'Bị từ chối']];
const LABEL: Record<string, string> = { PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối', DRAFT: 'Nháp' };

export function ModerationPage() {
  const [status, setStatus] = useState('PENDING');
  const q = useQuery(moderationQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Kiểm duyệt sản phẩm" lead="Chỉ sản phẩm đã duyệt mới hiển thị công khai. Kiểm tra ảnh, thông tin và giá rồi xác nhận từng điểm; từ chối cần nêu lý do để người bán chỉnh sửa." />
    <div className="flex gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có sản phẩm trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="moderation-queue">{rows.map((p) => <ModerationCard key={p.id} p={p} />)}</ul>
    </QueryState>
  </>;
}

const CHECKS = ['Ảnh là ảnh thật của món hàng, khớp tên và mô tả', 'Không thuộc hàng cấm, hàng giả hay cổ vật không được mua bán', 'Giá hợp lý so với giá trị (giá cao cần có chứng từ)'];

/** One product as a reviewer sees it: every fact named, the photos and papers, a warning for a high price and the points to confirm. */
function ModerationCard({ p }: { p: ModerationRow }) {
  const [ticked, setTicked] = useState<boolean[]>(() => CHECKS.map(() => false));
  const pending = p.moderation_status === 'PENDING';
  const auction = p.sale_mode === 'AUCTION';
  const high = isHighPrice(p.estimated_value) || isHighPrice(p.price_amount);
  const fields: [string, string][] = [
    ['Mã sản phẩm', p.sku_code], ['Danh mục', p.category_name], ['Tình trạng', p.condition === 'USED' ? 'Đã qua sử dụng' : 'Mới'],
    ['Hình thức', auction ? 'Đấu giá (độc bản)' : p.sale_mode === 'BOTH' ? 'Bán ngay và đấu giá' : 'Bán giá cố định'],
    [auction ? 'Giá khai' : 'Giá niêm yết', vnd(p.price_amount)], ['Người bán', p.seller_name],
  ];
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col sm:flex-row gap-4" data-sku={p.sku_code}>
    <div className="flex sm:flex-col gap-2 shrink-0 flex-wrap">
      <ProductImage src={p.main_image_ref} alt={'Ảnh đại diện: ' + p.title} className="w-36 h-36 rounded-lg object-cover" />
      {!!p.gallery?.length && <div data-testid="moderation-gallery"><DocumentPhotos photos={p.gallery} size="size-16" /></div>}
    </div>
    <div className="flex flex-col gap-2 min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{p.title}</strong><Badge value={p.moderation_status} label={LABEL[p.moderation_status]} />{high && <span className="nx-chip bg-primary/20 text-primary" data-testid="high-price">Giá trên 10 triệu</span>}</div>
      <dl className="grid grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-2">{fields.map(([label, value]) => <div key={label} className="min-w-0"><dt className="font-label-sm text-label-sm text-outline">{label}</dt><dd className="font-body-sm text-body-sm text-on-surface [overflow-wrap:anywhere]">{value}</dd></div>)}</dl>
      <p className="font-body-sm text-body-sm whitespace-pre-line line-clamp-4">{p.description}</p>
      {p.estimated_value && <p className="font-body-sm text-body-sm" data-testid="estimate">Giá trị ước tính: <strong className="tabular-nums">{vnd(p.estimated_value)}</strong>{p.estimate_basis ? ' • Căn cứ: ' + p.estimate_basis : ''}</p>}
      {attributeRows(p.attributes).length > 0 && <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 font-body-sm text-body-sm" data-testid="attributes">{attributeRows(p.attributes).map(([k, v]) => <div key={k} className="flex gap-2"><dt className="text-outline">{k}:</dt><dd>{v}</dd></div>)}</dl>}
      {!!p.documents?.length && <div className="flex flex-col gap-1"><span className="font-body-sm text-body-sm text-outline">Ảnh chứng từ ({p.documents.length}):</span><DocumentPhotos photos={p.documents} size="size-20" /></div>}
      {high && <Notice tone="warn" title="Giá trên 10.000.000 ₫ — kiểm tra kỹ">{p.documents?.length ? 'Đối chiếu giá với chứng từ đính kèm trước khi duyệt.' : 'Chưa có ảnh chứng từ. Cân nhắc từ chối và yêu cầu người bán bổ sung.'}</Notice>}
      {supportsDossier(p.category_code) && <ModerationDossierPanel id={p.id} pending={pending} />}
      <p className="font-label-sm text-label-sm text-outline">{p.submitted_at ? 'Gửi ' + time(p.submitted_at) : ''}{p.moderated_at ? ' • Quyết định ' + time(p.moderated_at) : ''}{p.moderation_reason ? ' • Lý do: ' + p.moderation_reason : ''}</p>
      {pending && <>
        <fieldset className="rounded-lg border border-outline-variant/40 p-3 flex flex-col gap-2">
          <legend className="px-1 font-label-md text-label-md">Xác nhận trước khi duyệt</legend>
          {CHECKS.map((text, i) => <label key={text} className="flex cursor-pointer items-start gap-2.5 font-body-sm text-body-sm"><Checkbox checked={ticked[i]} onChange={(e) => setTicked(ticked.map((v, j) => (j === i ? e.target.checked : v)))} />{text}</label>)}
        </fieldset>
        <div className="flex flex-wrap gap-2 items-start">
          <ActionButton icon="check" disabled={!ticked.every(Boolean)} refresh={[catalogKeys.moderation]} work={() => approveProduct(p.id, '')} successText={null}>Duyệt</ActionButton>
          <ReasonAction icon="close" refresh={[catalogKeys.moderation]} work={(reason) => rejectProduct(p.id, reason)} placeholder="Lý do từ chối (người bán sẽ thấy)">Từ chối</ReasonAction>
        </div>
      </>}
    </div>
  </li>;
}
