import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { APPLICANT_TYPE, APPLICATION_STATUS, approveApplication, DOCUMENT_KIND, rejectApplication, sellerKeys, type SellerApplicationRow } from '../../identity/sellerApplications';
import { privateImage } from '../../../shared/api/client';
import { time } from '../../../shared/lib/format';
import { asDataUrl } from '../../../shared/lib/photo';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { Notice } from '../../../shared/ui/Feedback';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

/** One application as a reviewer sees it: every field named, the photos, and the points to confirm before approving. */
export function ApplicationReview({ row }: { row: SellerApplicationRow }) {
  const a = row.application;
  const documents = a.documents ?? [];
  const business = a.applicant_type !== 'INDIVIDUAL';
  const checks = [
    business ? 'Tên pháp lý và mã số thuế khớp giấy đăng ký trong ảnh' : 'Số định danh khớp giấy tờ hoặc người trong ảnh',
    'Ảnh rõ, đọc được, là ảnh thật (không phải ảnh lấy trên mạng)',
    'Chủ tài khoản ngân hàng khớp người đăng ký hoặc đơn vị đăng ký',
    'Tên shop và hàng hóa không thuộc nhóm bị cấm',
  ];
  const [ticked, setTicked] = useState<boolean[]>(() => checks.map(() => false));
  const ready = documents.length > 0 && ticked.every(Boolean);
  const fields: [string, string | null | undefined][] = [
    ['Loại hồ sơ', APPLICANT_TYPE[a.applicant_type]],
    ['Tên shop', a.shop_name],
    ['Người đăng ký', row.applicant_name],
    ['Email', row.applicant_email],
    ['Số điện thoại tài khoản', a.contact_phone],
    ...(business ? [['Tên pháp lý', a.legal_name], ['Mã số thuế', a.tax_code]] as [string, string | null][] : [['CCCD/CMND', a.identity_number_masked]] as [string, string | null][]),
    ['Ngân hàng nhận tiền', a.payout_bank],
    ['Chủ tài khoản', a.payout_account_name],
    ['Số tài khoản', a.payout_account_masked],
    ...(a.pickup_address ? [['Địa chỉ lấy hàng', a.pickup_address]] as [string, string][] : []),
    ...(a.note ? [['Ghi chú', a.note]] as [string, string][] : []),
  ];
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4" data-shop={a.shop_name}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{a.shop_name}</strong><Badge value={a.status} label={APPLICATION_STATUS[a.status]} /><span className="nx-chip">{APPLICANT_TYPE[a.applicant_type]}</span></div>
    <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-3">{fields.map(([label, value]) => <div key={label} className="min-w-0">
      <dt className="font-label-sm text-label-sm text-outline">{label}</dt>
      <dd className="font-body-md text-body-md text-on-surface [overflow-wrap:anywhere]">{value || '—'}</dd>
    </div>)}</dl>
    <div>
      <p className="font-label-md text-label-md text-on-surface mb-2">Ảnh hồ sơ ({documents.length})</p>
      {documents.length === 0
        ? <Notice tone="warn">Hồ sơ không có ảnh giấy tờ hay ảnh cửa hàng nên chưa thể duyệt. Hãy từ chối và yêu cầu người đăng ký nộp lại kèm ảnh.</Notice>
        : <ul className="flex flex-wrap gap-3" data-testid="application-documents">{documents.map((d, i) => <li key={d.id}><DocumentThumb application={a.id} document={d.id} label={DOCUMENT_KIND[d.kind] + ' ' + (i + 1)} /></li>)}</ul>}
    </div>
    <p className="font-label-sm text-label-sm text-outline">Gửi {time(a.submitted_at)}{a.decided_at ? ' • Quyết định ' + time(a.decided_at) : ''}{a.decision_reason ? ' • Lý do: ' + a.decision_reason : ''}</p>
    {a.status === 'SUBMITTED' && <>
      {documents.length > 0 && <fieldset className="rounded-lg border border-outline-variant/40 p-4 flex flex-col gap-2">
        <legend className="px-1 font-label-md text-label-md">Xác nhận trước khi duyệt</legend>
        {checks.map((text, i) => <label key={text} className="flex cursor-pointer items-start gap-2.5 font-body-sm text-body-sm"><Checkbox checked={ticked[i]} onChange={(e) => setTicked(ticked.map((v, j) => (j === i ? e.target.checked : v)))} />{text}</label>)}
      </fieldset>}
      <div className="flex flex-wrap gap-2 items-start">
        <ActionButton icon="check" disabled={!ready} refresh={[sellerKeys.queue]} work={() => approveApplication(a.id)} confirm="Duyệt hồ sơ và cấp quyền người bán?" successText={null}>Duyệt</ActionButton>
        <ReasonAction icon="close" refresh={[sellerKeys.queue]} work={(reason) => rejectApplication(a.id, reason)} placeholder="Lý do từ chối (người đăng ký sẽ thấy)">Từ chối</ReasonAction>
      </div>
    </>}
  </li>;
}

/** The photo is fetched with the reviewer's sign-in; it has no public address. It is shown as a data: URL because the site's content policy allows no blob: images. */
function DocumentThumb({ application, document: id, label }: { application: string; document: string; label: string }) {
  const photo = useQuery({ queryKey: ['seller-application-document', application, id], queryFn: async () => asDataUrl(await privateImage(`/operations/seller-applications/${application}/documents/${id}`)), staleTime: Infinity });
  const url = photo.data;
  const [large, setLarge] = useState(false);
  if (photo.isError) return <span className="flex h-28 w-40 items-center justify-center rounded-lg bg-surface-container text-error font-label-sm text-label-sm text-center px-2">Không mở được ảnh</span>;
  if (!url) return <span className="flex h-28 w-40 items-center justify-center rounded-lg bg-surface-container text-outline font-label-sm text-label-sm" role="status">Đang tải ảnh…</span>;
  return <figure className="flex flex-col gap-1">
    <button type="button" onClick={() => setLarge(!large)} aria-expanded={large} aria-label={(large ? 'Thu nhỏ ' : 'Phóng to ') + label} className="rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
      <img src={url} alt={label} className={`rounded-lg bg-surface-container ${large ? 'max-h-[70vh] w-auto max-w-full object-contain' : 'h-28 w-40 object-cover'}`} />
    </button>
    <figcaption className="font-label-sm text-label-sm text-on-surface-variant">{label} · bấm để {large ? 'thu nhỏ' : 'xem lớn'}</figcaption>
  </figure>;
}
