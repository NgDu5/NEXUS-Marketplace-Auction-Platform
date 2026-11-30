import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { caseKeys, COMPLAINT_KIND, DECISION, myCaseQuery, respondToCase, uploadSellerEvidence, type CaseDetail, type CaseRefund } from '../api';
import { CaseSection, EvidenceField } from './CaseParts';
import { useEvidencePhotos } from '../caseHelpers';
import { orderEffects } from '../../orders/api';
import { DocumentPhotos } from '../../catalog/components/DocumentPhotos';
import { time, vnd } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import type { CaseViewer } from './CaseCard';

const SIDE = { BUYER: 'Người mua', SELLER: 'Người bán', STAFF: 'Nhân viên' } as const;
const REFUND_STATUS: Record<CaseRefund['status'], string> = {
  REQUESTED: 'Chờ duyệt hoàn tiền', PROCESSING: 'Đang xử lý hoàn tiền', SUCCEEDED: 'Đã hoàn tiền', FAILED: 'Hoàn tiền thất bại', UNKNOWN: 'Chưa xác nhận kết quả hoàn tiền',
};
const REFUND_METHOD: Record<CaseRefund['provider_mode'], string> = { WALLET: 'Ví NEXUS', SANDBOX: 'VNPAY sandbox', SIMULATED: 'Mô phỏng' };

/** The whole case as its buyer or seller sees it: what was said by both sides, the photos of each side, and the decision. Staff notes are never part of it. */
export function PartyCaseView({ id, viewer, canRespond }: { id: string; viewer: CaseViewer; canRespond: boolean }) {
  const q = useQuery(myCaseQuery(id));
  return <QueryState pending={q.isPending} error={q.error}>{q.data && <Body d={q.data} viewer={viewer} canRespond={canRespond} />}</QueryState>;
}

function Body({ d, viewer, canRespond }: { d: CaseDetail; viewer: CaseViewer; canRespond: boolean }) {
  const open = d.header.status !== 'RESOLVED';
  const sides = (['BUYER', 'SELLER'] as const).map((side) => ({ side, photos: d.evidence.filter((e) => e.side === side).map((e) => e.ref) }));
  const hasPhotos = sides.some((s) => s.photos.length > 0);
  const closed = d.header.status === 'RESOLVED';
  return <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 border-t border-outline-variant/30 pt-4" data-testid="party-case">
    <CaseSection title="Người mua nói gì" icon="person">
      {d.complaint_kind && <p className="font-body-sm text-body-sm"><span className="nx-chip mr-2">{COMPLAINT_KIND[d.complaint_kind]}</span><b>Người mua khiếu nại:</b> {COMPLAINT_KIND[d.complaint_kind]}{d.detail ? ' — ' + d.detail : ''}</p>}
      {!d.complaint_kind && d.detail && <p className="font-body-sm text-body-sm"><b>Lý do của người mua:</b> {d.detail}</p>}
      {!d.detail && !d.complaint_kind && <p className="font-body-sm text-body-sm text-outline">Chưa có nội dung.</p>}
    </CaseSection>
    <CaseSection title="Người bán nói gì" icon="storefront">
      {d.seller_response
        ? <p className="font-body-sm text-body-sm"><b>Người bán phản hồi{d.seller_responded_at ? ' (' + time(d.seller_responded_at) + ')' : ''}:</b> {d.seller_response}</p>
        : <p className="font-body-sm text-body-sm text-outline">{closed ? 'Người bán không phản hồi.' : 'Người bán chưa phản hồi.'}</p>}
    </CaseSection>
    {hasPhotos && <div className="lg:col-span-2"><CaseSection title="Ảnh bằng chứng" icon="photo_library">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{sides.map(({ side, photos }) => photos.length > 0 && <div key={side} className="flex flex-col gap-1"><span className="font-body-sm text-body-sm text-outline">Ảnh của {SIDE[side].toLowerCase()} ({photos.length}):</span><DocumentPhotos photos={photos} size="size-20" /></div>)}</div>
    </CaseSection></div>}
    {d.return_note && <div className="lg:col-span-2"><CaseSection title="Trả hàng" icon="local_shipping"><p className="font-body-sm text-body-sm"><b>Trả hàng:</b> {d.return_note}</p></CaseSection></div>}
    {(closed || !!d.refunds?.length) && <div className="lg:col-span-2"><CaseSection title={closed ? 'Kết quả' : 'Hoàn tiền'} icon="verified">
      {closed && <p className="font-body-sm text-body-sm text-tertiary">Kết quả: {d.decision_note ?? DECISION[d.header.decision ?? ''] ?? 'Đã đóng hồ sơ'}</p>}
      {!!d.refunds?.length && <ul aria-label="Trạng thái hoàn tiền" className="space-y-2 font-body-sm text-body-sm">
        {d.refunds.map((refund) => <li key={refund.id} className="flex flex-wrap items-center gap-x-2 gap-y-1"><strong>{REFUND_STATUS[refund.status]}</strong><span className="tabular-nums">{vnd(refund.amount)}</span><span className="text-outline">{REFUND_METHOD[refund.provider_mode]}</span></li>)}
      </ul>}
    </CaseSection></div>}
    {open && viewer === 'seller' && canRespond && <div className="lg:col-span-2"><SellerReply d={d} /></div>}
  </div>;
}

function SellerReply({ d }: { d: CaseDetail }) {
  const [text, setText] = useState('');
  const evidence = useEvidencePhotos((file) => uploadSellerEvidence(d.header.id, file));
  const action = useAction([caseKeys.all, ...orderEffects(d.header.order_id)]);
  if (d.header.status === 'AWAITING_RETURN') return null;
  return <CaseSection title="Trả lời hồ sơ" icon="reply" tone="action">
    <form className="flex flex-col gap-2" data-testid="seller-reply" onSubmit={(e) => { e.preventDefault(); action.mutate(async () => { await respondToCase(d.header.id, text.trim(), evidence.photos); setText(''); evidence.reset(); }); }}>
      <label className="nx-label">Phản hồi của bạn (người mua và nhân viên sẽ đọc)<textarea className="nx-input" rows={3} value={text} onChange={(e) => setText(e.target.value)} minLength={5} maxLength={2000} /></label>
      <EvidenceField evidence={evidence} label="Ảnh bằng chứng của bạn" testId="seller-photos" size="size-16" />
      <ErrorMessage error={action.error} />
      <div className="flex justify-end"><button type="submit" className="nx-btn h-9 px-3" disabled={action.isPending || evidence.uploading || text.trim().length < 5}>{action.isPending ? 'Đang gửi…' : 'Gửi phản hồi'}</button></div>
    </form>
  </CaseSection>;
}
