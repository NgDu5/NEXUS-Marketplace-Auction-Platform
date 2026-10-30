import { useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { DEMO_MODE } from '../../../shared/config';
import { ApiError } from '../../../shared/api/client';
import { saveToken } from '../../../shared/api/session';
import { login } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { IconInput, inputCls } from '../components/AuthFields';
import { go } from '../../../shared/lib/navigation';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

const wrongCredentials = (error: Error) => error instanceof ApiError && (error.code === 'INVALID_CREDENTIALS' || error.status === 401);

export function LoginPage() {
  const { query } = useRoute();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget)) as { email: string; password: string };
    try { const r = await login(body.email, body.password); saveToken(r.token, r.sessionId); go(query.get('next') ?? 'start'); }
    catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <AuthLayout><div className="relative w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl overflow-hidden">
    <div className="relative z-10 flex flex-col items-center text-center space-y-2 mb-6">
      <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Đăng nhập</h1>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">Một biểu mẫu cho mọi tài khoản; hệ thống tự mở đúng không gian theo vai trò của bạn.</p>
    </div>
    {error && <div className="relative z-10 mb-6"><ErrorMessage error={wrongCredentials(error) ? new Error('Sai tên đăng nhập hoặc mật khẩu.') : error} /></div>}
    <form className="relative z-10 flex flex-col space-y-5" onSubmit={(e) => void submit(e)}>
      <IconInput icon="alternate_email" label="Địa chỉ email"><input name="email" type="email" required autoComplete="username" className={inputCls} placeholder="ten@vidu.vn" /></IconInput>
      <IconInput icon="lock" label="Mật khẩu"><input name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className={inputCls + ' pr-12'} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary"><Icon name={show ? 'visibility_off' : 'visibility'} className="text-[20px]" /></button></IconInput>
      <div className="flex justify-end pt-1"><Link to="forgot-password" className="font-label-md text-label-md text-primary hover:underline">Quên mật khẩu?</Link></div>
      <button type="submit" disabled={busy} className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg tracking-wider uppercase hover:bg-primary-fixed transition-colors flex items-center justify-center gap-2 shadow-lg group disabled:opacity-60">{busy ? 'Đang xác thực…' : 'Đăng nhập'}<Icon name="arrow_forward" className="text-[18px] group-hover:translate-x-1 transition-transform" /></button>
    </form>
    <p className="relative z-10 mt-6 text-center font-body-sm text-body-sm text-on-surface-variant">Chưa có tài khoản? <Link to="register" className="font-label-md text-label-md text-primary hover:underline">Đăng ký mua hàng</Link> hoặc <Link to="register?type=seller" className="font-label-md text-label-md text-primary hover:underline">đăng ký bán hàng</Link></p>
    {DEMO_MODE && <details className="relative z-10 mt-6 w-full rounded-lg bg-surface-container-low p-3 font-body-sm text-body-sm text-on-surface-variant"><summary className="cursor-pointer font-label-md text-label-md text-on-surface">Tài khoản dùng thử</summary><p className="mt-2">admin, support, seller-a, seller-b, buyer-a, buyer-b <span className="text-outline">@nexus-demo.invalid</span> — mỗi tài khoản đúng một vai trò, mật khẩu xem trong README.</p></details>}
  </div></AuthLayout>;
}
