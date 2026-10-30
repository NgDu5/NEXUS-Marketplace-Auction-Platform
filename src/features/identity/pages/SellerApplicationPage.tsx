import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { APPLICANT_TYPE, APPLICATION_STATUS, myApplicationsQuery, sellerKeys, submitApplication, type SellerApplication } from '../sellerApplications';
import { SellerApplicationFields } from '../components/SellerApplicationFields';
import { readApplication, useApplicantType } from '../applicationForm';
import { AccountHeader } from '../components/AccountHeader';
import { PortalNav } from '../components/PortalNav';
import { useAction } from '../../../shared/hooks/useAction';
import { time } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function SellerApplicationPage() {
  const { me } = useSession();
  const q = useQuery(myApplicationsQuery());
  const history = q.data ?? [];
  const latest = history[0];
  const isSeller = me?.seller_approved === true;
  return <>
    <AccountHeader crumb="Đăng ký bán hàng" title="Hồ sơ đăng ký bán hàng" lead="Nhân viên kiểm tra hồ sơ rồi mở công cụ bán hàng cho tài khoản này. Thông tin ngân hàng chỉ để mô phỏng — hệ thống không chuyển tiền thật." />
    <PortalNav current="seller-application" />
    <QueryState pending={q.isPending} error={q.error}>
      {isSeller && <Notice tone="ok" title="Hồ sơ đã được duyệt" className="mb-6">Vào <Link to="seller/products" className="text-primary hover:underline">Quản lý sản phẩm</Link> để đăng bán.</Notice>}
      {latest?.status === 'SUBMITTED' && <Notice tone="info" title="Hồ sơ đang chờ duyệt" className="mb-6">Bạn đã gửi hồ sơ lúc {time(latest.submitted_at)}. Chưa thể gửi hồ sơ mới cho đến khi nhân viên quyết định.</Notice>}
      {latest?.status === 'REJECTED' && <Notice tone="error" title="Hồ sơ gần nhất bị từ chối" className="mb-6">{latest.decision_reason || 'Không nêu lý do.'} Bạn có thể chỉnh lại và gửi hồ sơ mới.</Notice>}
      {history.length > 0 && <ul className="flex flex-col gap-3 mb-6" data-testid="application-history">{history.map((a) => <ApplicationCard key={a.id} a={a} />)}</ul>}
      {!isSeller && latest?.status !== 'SUBMITTED' && latest?.status !== 'APPROVED' && <ApplicationForm defaultName={me?.full_name} defaultPhone={me?.phone} />}
    </QueryState>
  </>;
}

function ApplicationCard({ a }: { a: SellerApplication }) {
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-1">
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{a.shop_name}</strong><Badge value={a.status} label={APPLICATION_STATUS[a.status]} /><span className="nx-chip">{APPLICANT_TYPE[a.applicant_type]}</span></div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Liên hệ: {a.contact_name} • {a.contact_phone} • Lấy hàng: {a.pickup_address}</p>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Nhận tiền: {a.payout_bank} • {a.payout_account_name} • {a.payout_account_masked}{a.identity_number_masked ? ' • CCCD ' + a.identity_number_masked : ''}{a.tax_code ? ' • MST ' + a.tax_code : ''}{a.legal_name ? ' • ' + a.legal_name : ''}</p>
    <p className="font-label-sm text-label-sm text-outline">Gửi {time(a.submitted_at)}{a.decided_at ? ' • Quyết định ' + time(a.decided_at) : ''}{a.decision_reason ? ' • Lý do: ' + a.decision_reason : ''}</p>
  </li>;
}

function ApplicationForm({ defaultName = '', defaultPhone = '' }: { defaultName?: string; defaultPhone?: string }) {
  const [type, setType] = useApplicantType();
  const action = useAction([sellerKeys.mine]);
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const body = readApplication(e.currentTarget, type); action.mutate(() => submitApplication(body)); };
  return <form onSubmit={submit} className="rounded-xl bg-surface-container-low p-6 grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="seller-application-form">
    <SellerApplicationFields defaultName={defaultName} defaultPhone={defaultPhone} type={type} setType={setType} />
    <div className="sm:col-span-2 flex flex-col gap-3"><ErrorMessage error={action.error} />
      {action.isSuccess && <Notice tone="ok">Đã gửi hồ sơ. Nhân viên sẽ xem xét sớm.</Notice>}
      <button className="nx-btn self-end" disabled={action.isPending} type="submit">{action.isPending ? 'Đang gửi…' : 'Gửi hồ sơ đăng ký bán'}</button></div>
  </form>;
}
