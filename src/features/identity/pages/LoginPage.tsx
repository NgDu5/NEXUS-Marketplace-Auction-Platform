import { useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { DEMO_MODE } from '../../../shared/config';
import { ApiError } from '../../../shared/api/client';
import { saveToken } from '../../../shared/api/session';
import { googleSignIn, login, verifyLogin } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { AuthField, SubmitButton } from '../components/AuthField';
import { authInputClass } from '../authStyles';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { OtpStep } from '../components/OtpStep';
import { PasswordInput } from '../components/PasswordInput';
import { useAuthForm } from '../hooks/useAuthForm';
import type { LoginResult, OtpChallenge } from '../types';
import { normalizeEmail, validateEmail } from '../validation';
import { go } from '../../../shared/lib/navigation';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

const wrongCredentials = (error: Error) => error instanceof ApiError && (error.code === 'INVALID_CREDENTIALS' || error.status === 401);

export function LoginPage() {
  const { query } = useRoute();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const form = useAuthForm({ email: '', password: '' }, {
    email: (v) => validateEmail(v),
    password: (v) => (v ? null : 'Vui lòng nhập mật khẩu.'),
  });
  const enter = (r: LoginResult) => { if (!r.token) throw new Error('Phản hồi đăng nhập không hợp lệ.'); saveToken(r.token, r.sessionId); go(query.get('next') ?? 'start'); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.submit()) return;
    setBusy(true); setError(null);
    try {
      const r = await login(normalizeEmail(form.values.email), form.values.password);
      if (r.challenge) setChallenge(r.challenge); else enter(r);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  const withGoogle = async (credential: string) => {
    setBusy(true); setError(null);
    try { enter(await googleSignIn(credential)); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  if (challenge) return <AuthLayout><div className="w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl">
    <OtpStep challenge={challenge} title="Xác minh đăng nhập" intro="Để bảo vệ tài khoản, chúng tôi đã gửi mã xác minh tới" submitLabel="Xác minh và đăng nhập" backLabel="Dùng tài khoản khác"
      onVerify={async (code) => enter(await verifyLogin(challenge.challengeId, code))} onBack={() => { setChallenge(null); setError(null); }} />
  </div></AuthLayout>;

  return <AuthLayout><div className="relative w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl overflow-hidden">
    <div className="relative z-10 flex flex-col items-center text-center space-y-2 mb-6">
      <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Đăng nhập</h1>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">Một biểu mẫu cho mọi tài khoản; hệ thống tự mở đúng không gian theo vai trò của bạn.</p>
    </div>
    <div className="relative z-10 flex flex-col gap-5">
      <GoogleSignInButton onCredential={(c) => void withGoogle(c)} disabled={busy} />
      {error && <ErrorMessage error={wrongCredentials(error) ? new Error('Sai tên đăng nhập hoặc mật khẩu.') : error} />}
      <form className="flex flex-col gap-5" noValidate onSubmit={(e) => void submit(e)}>
        <AuthField id={form.id('email')} label="Địa chỉ email" icon="alternate_email" error={form.error('email')} valid={form.valid('email')} required={false}>
          <input {...form.input('email')} type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="ten@vidu.vn" className={authInputClass(!!form.error('email'), true)} />
        </AuthField>
        <PasswordInput id={form.id('password')} name="password" label="Mật khẩu" value={form.values.password} autoComplete="current-password" error={form.error('password')}
          onChange={(v) => form.set('password', v)} onBlur={form.input('password').onBlur} />
        <div className="flex justify-end -mt-2"><Link to="forgot-password" className="font-label-md text-label-md text-primary hover:underline">Quên mật khẩu?</Link></div>
        <SubmitButton busy={busy} busyLabel="Đang xác thực…">Đăng nhập<Icon name="arrow_forward" className="text-[18px]" /></SubmitButton>
      </form>
    </div>
    <p className="relative z-10 mt-6 text-center font-body-sm text-body-sm text-on-surface-variant">Chưa có tài khoản? <Link to="register" className="font-label-md text-label-md text-primary hover:underline">Đăng ký mua hàng</Link> hoặc <Link to="register?type=seller" className="font-label-md text-label-md text-primary hover:underline">đăng ký bán hàng</Link></p>
    {DEMO_MODE && <details className="relative z-10 mt-6 w-full rounded-lg bg-surface-container-low p-3 font-body-sm text-body-sm text-on-surface-variant"><summary className="cursor-pointer font-label-md text-label-md text-on-surface">Tài khoản dùng thử</summary><p className="mt-2">admin, support, seller-a, seller-b, buyer-a, buyer-b <span className="text-outline">@nexus-demo.invalid</span> — mỗi tài khoản đúng một vai trò, mật khẩu xem trong README.</p></details>}
  </div></AuthLayout>;
}
