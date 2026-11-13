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
import { AuthVisualPanel } from '../components/AuthVisualPanel';
import { useAuthForm } from '../hooks/useAuthForm';
import type { LoginResult, OtpChallenge } from '../types';
import { normalizeEmail, validateEmail } from '../validation';
import { go } from '../../../shared/lib/navigation';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

const wrongCredentials = (error: Error) =>
  error instanceof ApiError && (error.code === 'INVALID_CREDENTIALS' || error.status === 401);

export function LoginPage() {
  const { query } = useRoute();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const form = useAuthForm(
    { email: '', password: '' },
    {
      email: (v) => validateEmail(v),
      password: (v) => (v ? null : 'Vui lòng nhập mật khẩu.'),
    }
  );

  const enter = (r: LoginResult) => {
    if (!r.token) throw new Error('Phản hồi đăng nhập không hợp lệ.');
    saveToken(r.token, r.sessionId, r.refreshToken);
    go(query.get('next') ?? 'start');
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.submit()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await login(normalizeEmail(form.values.email), form.values.password);
      if (r.challenge) setChallenge(r.challenge);
      else enter(r);
    } catch (err) {
      setError(err as Error);
    } finally {
      setBusy(false);
    }
  };

  const withGoogle = async (credential: string) => {
    setBusy(true);
    setError(null);
    try {
      enter(await googleSignIn(credential));
    } catch (err) {
      setError(err as Error);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (email: string, pass: string) => {
    form.set('email', email);
    form.set('password', pass);
  };

  return (
    <AuthLayout hideHeader>
      <div className="relative w-full rounded-[32px] sm:rounded-[36px] bg-[#1e231b]/92 backdrop-blur-2xl border border-white/12 shadow-[0_30px_70px_rgba(8,12,7,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            {/* Header Greeting */}
            <div className="flex flex-col space-y-2 mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 w-fit text-[11px] font-medium tracking-[0.15em] text-[#dbc39c] uppercase">
                ✦ Chào mừng trở lại
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#f4f5f1] font-normal tracking-tight">
                Đăng nhập tài khoản
              </h1>
              <p className="text-white/60 text-xs sm:text-sm font-light leading-relaxed max-w-md">
                Khám phá các tuyệt tác di sản, tham gia phòng đấu VIP và quản lý bộ sưu tập của bạn.
              </p>
            </div>

            {challenge ? (
              <div className="w-full">
                <OtpStep
                  challenge={challenge}
                  title="Xác minh đăng nhập"
                  intro="Để bảo vệ tài khoản, chúng tôi đã gửi mã xác minh tới"
                  submitLabel="Xác minh và đăng nhập"
                  backLabel="Dùng tài khoản khác"
                  onVerify={async (code) => enter(await verifyLogin(challenge.challengeId, code))}
                  onBack={() => {
                    setChallenge(null);
                    setError(null);
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <GoogleSignInButton onCredential={(c) => void withGoogle(c)} disabled={busy} />

                <div className="relative flex items-center justify-center my-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <span className="relative px-4 text-[11px] uppercase tracking-wider text-white/40 bg-[#1e231b]">
                    Hoặc đăng nhập với mật khẩu
                  </span>
                </div>

                {error && (
                  <ErrorMessage
                    error={
                      wrongCredentials(error)
                        ? new Error('Sai tên đăng nhập hoặc mật khẩu.')
                        : error
                    }
                  />
                )}

                <form className="flex flex-col gap-4" noValidate onSubmit={(e) => void submit(e)}>
                  <AuthField
                    id={form.id('email')}
                    label="Địa chỉ email"
                    icon="alternate_email"
                    error={form.error('email')}
                    valid={form.valid('email')}
                    required={false}
                  >
                    <input
                      {...form.input('email')}
                      type="email"
                      inputMode="email"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="ten@vidu.vn"
                      className={authInputClass(!!form.error('email'), true)}
                    />
                  </AuthField>

                  <PasswordInput
                    id={form.id('password')}
                    name="password"
                    label="Mật khẩu"
                    value={form.values.password}
                    autoComplete="current-password"
                    error={form.error('password')}
                    onChange={(v) => form.set('password', v)}
                    onBlur={form.input('password').onBlur}
                  />

                  <div className="flex justify-end -mt-1">
                    <Link
                      to="forgot-password"
                      className="text-xs text-[#c3a47b] hover:text-[#dbc39c] transition-colors"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>

                  <SubmitButton busy={busy} busyLabel="Đang xác thực…">
                    Đăng nhập
                    <Icon name="arrow_forward" className="text-[18px]" />
                  </SubmitButton>
                </form>
              </div>
            )}
          </div>

          {/* Bottom Links & Demo Box */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col gap-4">
            <p className="text-center text-xs text-white/60">
              Chưa có tài khoản?{' '}
              <Link to="register" className="text-[#dbc39c] font-medium hover:underline">
                Đăng ký mua hàng
              </Link>{' '}
              hoặc{' '}
              <Link to="register?type=seller" className="text-[#dbc39c] font-medium hover:underline">
                Đăng ký bán hàng
              </Link>
            </p>

            {DEMO_MODE && (
              <details className="w-full rounded-2xl bg-black/30 border border-white/8 p-3 text-xs text-white/70">
                <summary className="cursor-pointer font-medium text-[#dbc39c] flex items-center justify-between">
                  <span>✦ Tài khoản dùng thử (Điền nhanh)</span>
                  <span className="text-[10px] text-white/40">Demo Mode</span>
                </summary>
                <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => fillDemo('buyer-a@nexus-demo.invalid', 'NexusDemo!2026')}
                    className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-[11px] border border-white/10"
                  >
                    Buyer A
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('seller-a@nexus-demo.invalid', 'NexusDemo!2026')}
                    className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-[11px] border border-white/10"
                  >
                    Seller A
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin@nexus-demo.invalid', 'NexusDemo!2026')}
                    className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-[11px] border border-white/10"
                  >
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('support@nexus-demo.invalid', 'NexusDemo!2026')}
                    className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-[11px] border border-white/10"
                  >
                    Support
                  </button>
                </div>
              </details>
            )}
          </div>
        </div>

        {/* Right Visual Art Panel (Reference Image 3) */}
        <div className="hidden lg:block lg:col-span-5 p-4 sm:p-5">
          <AuthVisualPanel
            badge="Bảo Chứng Độc Bản VIP"
            title="Những tuyệt tác di sản, chờ đón người chủ nhân."
            quote="Nơi lưu giữ, giám định và đấu giá các bảo vật vô giá với công nghệ xác thực nguồn gốc minh bạch."
            image="/landing-pages/inner-green-assets/card-auction.webp"
          />
        </div>
      </div>
    </AuthLayout>
  );
}
