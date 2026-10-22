import { useState, type FormEvent } from 'react';
import { AccessDenied } from '../../../shared/components/AccessDenied';
import { ApplicationFields } from '../components/ApplicationFields';
import { useSellerApplications } from '../hooks/useSellerApplications';
import { useSession } from '../hooks/useSession';
import { applicationBody } from '../model';
import type { ApplicantType } from '../types';

export function SellerApplicationPage() {
  const { profile, refresh } = useSession();
  const [type, setType] = useState<ApplicantType>('INDIVIDUAL');
  const { history, error, busy, submit: submitApplication, reload } = useSellerApplications(profile?.role === 'SELLER');
  if (profile?.role !== 'SELLER') return <AccessDenied message="Hồ sơ này dành cho tài khoản Seller." />;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); submitApplication(applicationBody(new FormData(event.currentTarget), type));
  };
  return <section><h1>Hồ sơ bán hàng</h1>
    <p role="status">{profile.seller_approved ? 'Hồ sơ đã được duyệt.' : 'Chưa được duyệt bán hàng. Xem trạng thái hồ sơ bên dưới.'}</p>
    <button onClick={() => { void refresh(); reload(); }}>Tải lại trạng thái và quyền</button>
    {error && <p role="alert">{error}</p>}
    {history.map(a => <article key={a.id}><h2>{a.shop_name}</h2><p>Trạng thái: {a.status}</p>
      {a.decision_reason && <p>Lý do: {a.decision_reason}</p>}<p>CCCD/CMND: {a.identity_number_masked}</p><p>Tài khoản: {a.payout_account_masked}</p></article>)}
    {!profile.seller_approved && history[0]?.status === 'REJECTED' && <details><summary>Nộp lại hồ sơ</summary>
      <form onSubmit={submit}><ApplicationFields type={type} onType={setType} /><button disabled={busy}>Gửi hồ sơ mới</button></form>
    </details>}
  </section>;
}
