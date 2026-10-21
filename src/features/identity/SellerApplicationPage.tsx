import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../../shared/api/client';
import { ApplicationFields } from './ApplicationFields';
import { applicationBody, type ApplicantType, type ApplicationView } from './application';
import { useSession } from './useSession';
export function SellerApplicationPage() {
  const { profile, refresh } = useSession();
  const [history, setHistory] = useState<ApplicationView[]>([]); const [error, setError] = useState('');
  const [type, setType] = useState<ApplicantType>('INDIVIDUAL'); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try { setHistory(await api<ApplicationView[]>('/me/seller-application')); setError(''); }
    catch (e) { setError(String(e)); }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    if (profile?.role === 'SELLER') api<ApplicationView[]>('/me/seller-application', { signal: controller.signal })
      .then(setHistory).catch(e => { if (!controller.signal.aborted) setError(String(e)); });
    return () => controller.abort();
  }, [profile?.role]);
  if (profile?.role !== 'SELLER') return <section><h1>Không có quyền truy cập</h1><p>Hồ sơ này dành cho tài khoản Seller.</p></section>;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setError('');
    try { await api('/me/seller-application', { method: 'POST', body: JSON.stringify(applicationBody(form, type)) }); await load(); }
    catch (e) { setError(String(e)); } finally { setBusy(false); }
  };
  return <section><h1>Hồ sơ bán hàng</h1>
    <p role="status">{profile.seller_approved ? 'Hồ sơ đã được duyệt.' : 'Chưa được duyệt bán hàng. Xem trạng thái hồ sơ bên dưới.'}</p>
    <button onClick={() => { void refresh(); void load(); }}>Tải lại trạng thái và quyền</button>
    {error && <p role="alert">{error}</p>}
    {history.map(a => <article key={a.id}><h2>{a.shop_name}</h2><p>Trạng thái: {a.status}</p>
      {a.decision_reason && <p>Lý do: {a.decision_reason}</p>}<p>CCCD/CMND: {a.identity_number_masked}</p><p>Tài khoản: {a.payout_account_masked}</p></article>)}
    {!profile.seller_approved && history[0]?.status === 'REJECTED' && <details><summary>Nộp lại hồ sơ</summary>
      <form onSubmit={submit}><ApplicationFields type={type} onType={setType} /><button disabled={busy}>Gửi hồ sơ mới</button></form>
    </details>}
  </section>;
}
