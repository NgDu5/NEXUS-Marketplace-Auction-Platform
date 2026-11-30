import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { APPLICANT_TYPE, APPLICATION_STATUS, myApplicationsQuery, sellerKeys, submitApplication, type ApplicationDocument, type SellerApplication } from '../sellerApplications';
import { SellerApplicationFields } from '../components/SellerApplicationFields';
import { photoProblem, readApplication, useApplicantType } from '../applicationForm';
import { AccountHeader } from '../components/AccountHeader';
import { PortalNav } from '../components/PortalNav';
import { useAction } from '../../../shared/hooks/useAction';
import { time } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';

/** Only for a Seller account that is not approved yet: where the application stands and, when it was refused, the form to send it again. */
export function SellerApplicationPage() {
  const { me } = useSession();
  const approved = me?.seller_approved === true;
  // An approved Seller has no application page any more: old links and notifications land on their products.
  useEffect(() => { if (approved) go('seller/products'); }, [approved]);
  const q = useQuery(myApplicationsQuery());
  const history = q.data ?? [];
  const latest = history[0];
  if (approved) return null;
  return <>
    <AccountHeader crumb="Đăng ký bán hàng" title="Hồ sơ đăng ký bán hàng" lead="Nhân viên kiểm tra hồ sơ rồi mở công cụ bán hàng cho tài khoản này." />
    <PortalNav current="seller-application" />
    <QueryState pending={q.isPending} error={q.error}>
      {latest?.status === 'SUBMITTED' && <Notice tone="info" title="Hồ sơ đang chờ duyệt" className="mb-6">Bạn đã gửi hồ sơ lúc {time(latest.submitted_at)}. Chưa thể gửi hồ sơ mới cho đến khi nhân viên quyết định.</Notice>}
      {latest?.status === 'REJECTED' && <Notice tone="error" title="Hồ sơ gần nhất bị từ chối" className="mb-6">{latest.decision_reason || 'Không nêu lý do.'} Bạn có thể chỉnh lại và gửi hồ sơ mới.</Notice>}
      {history.length > 0 && <ul className="flex flex-col gap-3 mb-6" data-testid="application-history">{history.map((a) => <ApplicationCard key={a.id} a={a} />)}</ul>}
      {latest?.status !== 'SUBMITTED' && latest?.status !== 'APPROVED' && <ApplicationForm />}
    </QueryState>
  </>;
}

function ApplicationCard({ a }: { a: SellerApplication }) {
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-1">
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{a.shop_name}</strong><Badge value={a.status} label={APPLICATION_STATUS[a.status]} /><span className="nx-chip">{APPLICANT_TYPE[a.applicant_type]}</span></div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Ảnh hồ sơ đã gửi: {a.documents?.length ?? 0}</p>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Nhận tiền: {a.payout_bank} • {a.payout_account_name} • {a.payout_account_masked}{a.identity_number_masked ? ' • CCCD ' + a.identity_number_masked : ''}{a.tax_code ? ' • MST ' + a.tax_code : ''}{a.legal_name ? ' • ' + a.legal_name : ''}</p>
    <p className="font-label-sm text-label-sm text-outline">Gửi {time(a.submitted_at)}{a.decided_at ? ' • Quyết định ' + time(a.decided_at) : ''}{a.decision_reason ? ' • Lý do: ' + a.decision_reason : ''}</p>
  </li>;
}

function ApplicationForm() {
  const [type, setType] = useApplicantType();
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [missing, setMissing] = useState('');
  const action = useAction([sellerKeys.mine]);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const problem = photoProblem(documents, type);
    setMissing(problem ?? '');
    if (problem) return;
    const body = readApplication(e.currentTarget, type, documents);
    action.mutate(() => submitApplication(body));
  };
  return <form onSubmit={submit} className="rounded-xl bg-surface-container-low p-6 grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="seller-application-form">
    <SellerApplicationFields type={type} setType={setType} documents={documents} setDocuments={setDocuments} />
    <div className="sm:col-span-2 flex flex-col gap-3">{missing && <Notice tone="warn">{missing}</Notice>}<ErrorMessage error={action.error} />
      {action.isSuccess && <Notice tone="ok">Đã gửi hồ sơ. Nhân viên sẽ xem xét sớm.</Notice>}
      <button className="nx-btn self-end" disabled={action.isPending} type="submit">{action.isPending ? 'Đang gửi…' : 'Gửi hồ sơ đăng ký bán'}</button></div>
  </form>;
}
