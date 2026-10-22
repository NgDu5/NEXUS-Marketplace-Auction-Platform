import { useState, type FormEvent } from 'react';
import { ApplicationFields } from '../components/ApplicationFields';
import { useRegisterAccount } from '../hooks/useRegisterAccount';
import { registrationBody } from '../model';
import type { ApplicantType } from '../types';

export function RegisterPage({ seller }: { seller: boolean }) {
  const [type, setType] = useState<ApplicantType>('INDIVIDUAL');
  const { submit: register, busy, error, success } = useRegisterAccount();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); register(registrationBody(new FormData(event.currentTarget), seller, type));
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
