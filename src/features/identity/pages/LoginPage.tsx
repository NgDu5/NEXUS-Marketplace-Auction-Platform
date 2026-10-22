import { useEffect, useState, type FormEvent } from 'react';
import { useSession } from '../hooks/useSession';
import { landing } from '../model';

export function LoginPage() {
  const { profile, login } = useSession();
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (profile) window.location.hash = `#/${landing(profile)}`; }, [profile]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setError('');
    try { await login(String(form.get('email')), String(form.get('password'))); }
    catch (e) { setError(e instanceof Error ? e.message : 'Đăng nhập thất bại.'); }
    finally { setBusy(false); }
  };
  return <section><a href="#/">NEXUS</a><h1>Đăng nhập</h1><form onSubmit={submit}>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
  </form><p><a href="#/register">Đăng ký mua hàng</a> · <a href="#/register?type=seller">Đăng ký bán hàng</a></p></section>;
}
