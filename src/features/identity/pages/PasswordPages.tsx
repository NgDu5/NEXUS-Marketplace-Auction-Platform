import { useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { changePassword, forgotPassword, resetPassword } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { IconInput, inputCls } from '../components/AuthFields';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { email: string };
    try { await forgotPassword(f.email); setDone(true); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <AuthLayout><div className="w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl flex flex-col gap-5" data-testid="forgot-password">
    <h1 className="font-headline-lg text-headline-lg">Quên mật khẩu</h1>
    {done ? <Notice tone="ok" title="Đã nhận yêu cầu">Nếu e-mail có tài khoản, một liên kết đặt lại mật khẩu (dùng một lần, hết hạn sau ít phút) đã được gửi. Môi trường này ghi liên kết vào nhật ký máy chủ, không gửi thư thật.</Notice>
      : <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)}>
        <IconInput icon="alternate_email" label="E-mail đăng nhập"><input name="email" type="email" required autoComplete="username" className={inputCls} /></IconInput>
        <ErrorMessage error={error} />
        <button type="submit" disabled={busy} className="nx-btn h-12">{busy ? 'Đang gửi…' : 'Gửi liên kết đặt lại'}</button>
      </form>}
    <Link to="login" className="text-primary hover:underline text-center">Quay lại đăng nhập</Link>
  </div></AuthLayout>;
}

export function ResetPasswordPage() {
  const { query } = useRoute();
  const token = query.get('token') ?? '';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { password: string; confirm: string };
    if (f.password !== f.confirm) { setError(new Error('Mật khẩu xác nhận chưa khớp.')); setBusy(false); return; }
    try { await resetPassword(token, f.password); setDone(true); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <AuthLayout><div className="w-full rounded-2xl bg-surface p-6 sm:p-8 shadow-2xl flex flex-col gap-5" data-testid="reset-password">
    <h1 className="font-headline-lg text-headline-lg">Đặt mật khẩu mới</h1>
    {!token ? <Notice tone="error" title="Thiếu mã đặt lại">Hãy mở lại liên kết trong thư, hoặc yêu cầu liên kết mới.</Notice>
      : done ? <Notice tone="ok" title="Đã đổi mật khẩu">Các phiên đăng nhập cũ đã bị đăng xuất. Hãy đăng nhập bằng mật khẩu mới.</Notice>
      : <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)}>
        <IconInput icon="lock" label="Mật khẩu mới" hint="12–64 ký tự"><input name="password" type="password" required minLength={12} maxLength={64} autoComplete="new-password" className={inputCls} /></IconInput>
        <IconInput icon="lock_clock" label="Xác nhận mật khẩu"><input name="confirm" type="password" required autoComplete="new-password" className={inputCls} /></IconInput>
        <ErrorMessage error={error} />
        <button type="submit" disabled={busy} className="nx-btn h-12">{busy ? 'Đang lưu…' : 'Đặt mật khẩu'}</button>
      </form>}
    <Link to="login" className="text-primary hover:underline text-center">Đến trang đăng nhập</Link>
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
