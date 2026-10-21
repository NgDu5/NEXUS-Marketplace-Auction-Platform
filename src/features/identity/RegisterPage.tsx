import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api/client';
import { ApplicationFields } from './ApplicationFields';
import { registrationBody, type ApplicantType } from './application';

export function RegisterPage({ seller }: { seller: boolean }) {
  const [type, setType] = useState<ApplicantType>('INDIVIDUAL');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [success, setSuccess] = useState('');
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setError('');
    try { const result = await api<{ message: string }>('/auth/register', { method: 'POST', body: JSON.stringify(registrationBody(form, seller, type)) }); setSuccess(result.message); }
    catch (e) { setError(e instanceof Error ? e.message : 'Không đăng ký được.'); }
    finally { setBusy(false); }
  };
  return <section><a href="#/">NEXUS</a><h1>{seller ? 'Đăng ký người bán' : 'Đăng ký người mua'}</h1>
    {success ? <><p role="status">{success}</p><a href="#/login">Đăng nhập</a></> : <form onSubmit={submit}>
      <label>Họ tên<input name="fullName" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Số điện thoại<input name="phone" required pattern="0[0-9]{9}" autoComplete="tel" /></label>
      <label>Mật khẩu<input name="password" type="password" required minLength={12} maxLength={64} autoComplete="new-password" /></label>
      {seller && <ApplicationFields type={type} onType={setType} />}
      {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Đang gửi…' : 'Đăng ký'}</button>
    </form>}
    <p><a href={seller ? '#/register' : '#/register?type=seller'}>{seller ? 'Đăng ký mua hàng' : 'Đăng ký bán hàng'}</a> · <a href="#/login">Đăng nhập</a></p>
  </section>;
}
