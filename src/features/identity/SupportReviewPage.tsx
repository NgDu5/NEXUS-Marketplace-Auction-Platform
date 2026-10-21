import { useCallback, useEffect, useState } from 'react';
import { api } from '../../shared/api/client';
import type { ApplicationView } from './application';
interface QueueRow { applicant_id: string; applicant_name: string; applicant_email: string; application: ApplicationView }
export function SupportReviewPage() {
  const [rows, setRows] = useState<QueueRow[]>([]); const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); const [reasons, setReasons] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    try { const data = await api<QueueRow[]>('/operations/seller-applications'); setRows(data); setError(''); }
    catch (e) { setError(String(e)); }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    api<QueueRow[]>('/operations/seller-applications', { signal: controller.signal })
      .then(setRows).catch(e => { if (!controller.signal.aborted) setError(String(e)); });
    return () => controller.abort();
  }, []);
  const decide = async (id: string, approve: boolean) => {
    setBusy(true); setError('');
    try { await api(`/operations/seller-applications/${id}/${approve ? 'approve' : 'reject'}`, {
      method: 'POST', ...(approve ? {} : { body: JSON.stringify({ reason: reasons[id] ?? '' }) }),
    }); await load(); }
    catch (e) { setError(String(e)); } finally { setBusy(false); }
  };
  return <section><h1>Duyệt hồ sơ Seller</h1><p>Danh sách tối đa 200 hồ sơ, ưu tiên hồ sơ chờ duyệt.</p>
    <button onClick={() => { void load(); }}>Tải lại</button>{error && <p role="alert">{error}</p>}
    {rows.length === 0 && <p>Chưa có hồ sơ.</p>}
    {rows.map(row => <article key={row.application.id}><h2>{row.application.shop_name}</h2>
      <p>{row.applicant_name} · {row.applicant_email}</p><p>Trạng thái: {row.application.status}</p>
      <p>Địa chỉ lấy hàng: {row.application.pickup_address}</p><p>CCCD/CMND: {row.application.identity_number_masked}</p>
      <p>Tài khoản nhận tiền: {row.application.payout_account_masked}</p>
      {row.application.status === 'SUBMITTED' ? <>
        <button disabled={busy} onClick={() => { void decide(row.application.id, true); }}>Duyệt hồ sơ {row.application.shop_name}</button>
        <label>Lý do từ chối<textarea minLength={5} value={reasons[row.application.id] ?? ''}
          onChange={e => setReasons({ ...reasons, [row.application.id]: e.target.value })} /></label>
        <button disabled={busy || (reasons[row.application.id]?.trim().length ?? 0) < 5}
          onClick={() => { void decide(row.application.id, false); }}>Từ chối hồ sơ {row.application.shop_name}</button>
      </> : <p>{row.application.decision_reason ?? 'Đã xử lý'}</p>}
    </article>)}
  </section>;
}
