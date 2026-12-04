import { useState } from 'react';
import { changePassword, forgotPassword, resetPassword, verifyResetCode } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { AuthField, SubmitButton } from '../components/AuthField';
import { authInputClass } from '../authStyles';
import { OtpStep } from '../components/OtpStep';
import { PasswordInput, PasswordStrength } from '../components/PasswordInput';
import { useAuthForm } from '../hooks/useAuthForm';
import type { OtpChallenge } from '../types';
import { normalizeEmail, validateConfirm, validateEmail, validatePassword } from '../validation';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

type Step = { kind: 'email' } | { kind: 'code'; challenge: OtpChallenge } | { kind: 'password'; token: string } | { kind: 'done' };

/** Forgot password in three quiet steps: e-mail, the code we send, a new password. The answer never says whether the e-mail has an account. */
export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>({ kind: 'email' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [show, setShow] = useState(false);
  const email = useAuthForm({ email: '' }, { email: (v) => validateEmail(v) });
  const fresh = useAuthForm({ password: '', confirm: '' }, {
    password: (v) => validatePassword(v, [email.values.email]),
    confirm: (v, all) => validateConfirm(v, all.password),
  });

  const sendCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.submit()) return;
    setBusy(true); setError(null);
    try { setStep({ kind: 'code', challenge: (await forgotPassword(normalizeEmail(email.values.email))).challenge }); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  const save = async (e: React.FormEvent<HTMLFormElement>, token: string) => {
    e.preventDefault();
    if (!fresh.submit()) return;
    setBusy(true); setError(null);
    try { await resetPassword(token, fresh.values.password); setStep({ kind: 'done' }); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  return <AuthLayout><div className="w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl flex flex-col gap-5" data-testid="forgot-password">
    {step.kind === 'code' && <OtpStep challenge={step.challenge} title="Nhập mã xác minh" intro="Nếu email này có tài khoản, chúng tôi đã gửi mã xác minh tới" submitLabel="Xác minh" backLabel="Dùng email khác"
      onVerify={async (code) => setStep({ kind: 'password', token: (await verifyResetCode(step.challenge.challengeId, code)).token })} onBack={() => setStep({ kind: 'email' })} />}
    {step.kind === 'email' && <>
      <div className="flex flex-col gap-2"><h1 className="font-headline-lg text-headline-lg">Quên mật khẩu</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Nhập email đăng nhập. Chúng tôi sẽ gửi một mã xác minh 6 số để bạn đặt mật khẩu mới.</p></div>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => void sendCode(e)}>
        <AuthField id={email.id('email')} label="Email đăng nhập" icon="alternate_email" error={email.error('email')} valid={email.valid('email')}>
          <input {...email.input('email')} type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="ten@vidu.vn" className={authInputClass(!!email.error('email'), true)} />
        </AuthField>
        <ErrorMessage error={error} />
        <SubmitButton busy={busy} busyLabel="Đang gửi mã…">Gửi mã xác minh</SubmitButton>
      </form></>}
    {step.kind === 'password' && <>
      <div className="flex flex-col gap-2"><h1 className="font-headline-lg text-headline-lg">Đặt mật khẩu mới</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Email đã được xác minh. Chọn mật khẩu mới; mọi phiên đăng nhập cũ sẽ bị đăng xuất.</p></div>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => void save(e, step.token)} data-testid="reset-password">
        <PasswordInput id={fresh.id('password')} name="password" label="Mật khẩu mới" hint="12–64 ký tự" value={fresh.values.password} autoComplete="new-password" error={fresh.error('password')} shown={show} onToggle={setShow}
          onChange={(v) => fresh.set('password', v)} onBlur={fresh.input('password').onBlur} />
        <PasswordStrength password={fresh.values.password} personal={[email.values.email]} />
        <PasswordInput id={fresh.id('confirm')} name="confirm" label="Nhập lại mật khẩu" value={fresh.values.confirm} autoComplete="new-password" error={fresh.error('confirm')} shown={show} onToggle={setShow}
          onChange={(v) => fresh.set('confirm', v)} onBlur={fresh.input('confirm').onBlur} />
        <ErrorMessage error={error} />
        <SubmitButton busy={busy} busyLabel="Đang lưu…">Đặt mật khẩu</SubmitButton>
      </form></>}
    {step.kind === 'done' && <Notice tone="ok" title="Đã đổi mật khẩu">Các phiên đăng nhập cũ đã bị đăng xuất. Hãy đăng nhập bằng mật khẩu mới.</Notice>}
    <Link to="login" className={step.kind === 'done' ? 'nx-btn h-12' : 'text-primary hover:underline text-center'}>{step.kind === 'done' ? 'Đến trang đăng nhập' : 'Quay lại đăng nhập'}</Link>
  </div></AuthLayout>;
}

export function ChangePasswordForm() {
  const action = useAction([]);
  return <section className="rounded-xl bg-surface-container-low p-6" data-testid="change-password">
    <h2 className="font-headline-sm text-headline-sm mb-4">Đổi mật khẩu</h2>
    <form className="grid grid-cols-1 sm:grid-cols-3 gap-4" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
      if (f.next !== f.confirm) { action.reset(); action.mutate(() => Promise.reject(new Error('Mật khẩu xác nhận chưa khớp.'))); return; }
      action.mutate(async () => { await changePassword(f.current, f.next); form.reset(); });
    }}>
      <label className="nx-label">Mật khẩu hiện tại<input className="nx-input h-11" name="current" type="password" required autoComplete="current-password" /></label>
      <label className="nx-label">Mật khẩu mới (12–64 ký tự)<input className="nx-input h-11" name="next" type="password" required minLength={12} maxLength={64} autoComplete="new-password" /></label>
      <label className="nx-label">Xác nhận mật khẩu mới<input className="nx-input h-11" name="confirm" type="password" required autoComplete="new-password" /></label>
      <div className="sm:col-span-3 flex flex-col gap-2"><ErrorMessage error={action.error} />
        {action.isSuccess && <p className="text-tertiary font-body-sm text-body-sm" role="status">Đã đổi mật khẩu; các phiên đăng nhập khác đã bị đăng xuất.</p>}
        <button className="nx-btn self-end" type="submit" disabled={action.isPending}>{action.isPending ? 'Đang lưu…' : 'Đổi mật khẩu'}</button></div>
    </form>
  </section>;
}
