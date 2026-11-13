import { useRef, useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { go } from '../../../shared/lib/navigation';
import { saveToken } from '../../../shared/api/session';
import { googleSignIn, register, registerSeller, verifyRegistration } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { AuthField, SubmitButton } from '../components/AuthField';
import { authInputClass } from '../authStyles';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { OtpStep } from '../components/OtpStep';
import { PasswordInput, PasswordStrength } from '../components/PasswordInput';
import { SellerApplicationFields } from '../components/SellerApplicationFields';
import { useAuthForm } from '../hooks/useAuthForm';
import { readApplication, useApplicantType } from '../applicationForm';
import type { LoginResult, OtpChallenge } from '../types';
import { NAME_MAX, normalizeEmail, normalizeName, normalizePhone, validateConfirm, validateEmail, validateFullName, validatePassword, validatePhone } from '../validation';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function RegisterPage() {
  const { query } = useRoute();
  const seller = query.get('type') === 'seller';
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [show, setShow] = useState(false);
  const [type, setType] = useApplicantType();
  const form = useAuthForm({ fullName: '', email: '', phone: '', password: '', confirm: '' }, {
    fullName: (v) => validateFullName(v),
    email: (v) => validateEmail(v),
    phone: (v) => validatePhone(v),
    password: (v, all) => validatePassword(v, [all.fullName, all.email]),
    confirm: (v, all) => validateConfirm(v, all.password),
  });
  const enter = (r: LoginResult) => { if (!r.token) throw new Error('Phản hồi đăng ký không hợp lệ.'); saveToken(r.token, r.sessionId); go(query.get('next') ?? 'start'); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.submit()) return;
    const element = formRef.current;
    if (seller && element && !element.checkValidity()) { element.reportValidity(); return; }
    setBusy(true); setError(null);
    const account = { fullName: normalizeName(form.values.fullName), email: normalizeEmail(form.values.email), phone: normalizePhone(form.values.phone), password: form.values.password };
    try {
      const r = seller && element ? await registerSeller({ ...account, accountType: 'SELLER', application: readApplication(element, type) }) : await register(account);
      if (r.challenge) setChallenge(r.challenge); else setDone(true);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  const withGoogle = async (credential: string) => {
    setBusy(true); setError(null);
    try { enter(await googleSignIn(credential)); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  const personal = [form.values.fullName, form.values.email];
  return <AuthLayout wide><div className="relative w-full overflow-hidden rounded-xl bg-surface-container-low shadow-2xl p-6 sm:p-10">
    {challenge && <div className="mx-auto max-w-md"><OtpStep challenge={challenge} title="Xác minh email" intro="Chúng tôi đã gửi mã xác minh tới" submitLabel={seller ? 'Xác minh và gửi hồ sơ' : 'Xác minh và tạo tài khoản'}
      backLabel="Sửa thông tin đăng ký" onVerify={async (code) => enter(await verifyRegistration(challenge.challengeId, code))} onBack={() => setChallenge(null)} /></div>}
    <div hidden={!!challenge}>
      <div className="relative z-10 flex flex-col gap-space-sm mb-8">
        <div role="tablist" aria-label="Loại tài khoản" className="inline-flex self-start rounded-lg bg-surface-container p-1 gap-1">
          <Link to="register" className={`px-4 h-10 inline-flex items-center rounded-md font-label-md text-label-md ${seller ? 'text-on-surface-variant hover:text-on-surface' : 'bg-primary text-on-primary'}`}>Tôi muốn mua</Link>
          <Link to="register?type=seller" className={`px-4 h-10 inline-flex items-center rounded-md font-label-md text-label-md ${seller ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>Tôi muốn bán</Link>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface text-balance">{seller ? 'Đăng ký bán hàng' : 'Đăng ký tài khoản người mua'}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">{seller
          ? 'Tạo một tài khoản Người bán riêng kèm hồ sơ đăng ký. Cho tới khi nhân viên duyệt, tài khoản chỉ quản lý hồ sơ của mình; nó không dùng để mua hàng hay đấu giá.'
          : 'Tài khoản Người mua có thể mua ngay, đấu giá và dùng ví NEXUS. Muốn bán hàng, hãy đăng ký một tài khoản Người bán riêng.'}</p>
      </div>
      {done ? <div className="relative z-10 flex flex-col gap-4"><Notice tone="ok" title={seller ? 'Đã gửi hồ sơ đăng ký bán hàng' : 'Đã tạo tài khoản Người mua'}>{seller ? 'Đăng nhập để theo dõi hồ sơ; công cụ bán hàng mở sau khi nhân viên duyệt.' : 'Vui lòng đăng nhập bằng email và mật khẩu vừa tạo.'}</Notice><Link to="login" className="nx-btn h-12">Đến trang đăng nhập</Link></div> :
      <div className="relative z-10 flex flex-col gap-space-xl">
        {!seller && <GoogleSignInButton onCredential={(c) => void withGoogle(c)} disabled={busy} />}
        <form ref={formRef} className="flex flex-col gap-space-xl" noValidate onSubmit={(e) => void submit(e)}>
          <AuthField id={form.id('fullName')} label="Họ và tên đầy đủ" icon="badge" hint="Có dấu tiếng Việt" error={form.error('fullName')} valid={form.valid('fullName')}>
            <input {...form.input('fullName')} maxLength={NAME_MAX + 20} autoComplete="name" placeholder="Nguyễn Hoàng An" className={authInputClass(!!form.error('fullName'), true)} />
          </AuthField>
          <AuthField id={form.id('email')} label="Email giao dịch" icon="alternate_email" hint="Mã xác minh gửi về đây" error={form.error('email')} valid={form.valid('email')}>
            <input {...form.input('email')} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="ten@vidu.vn" className={authInputClass(!!form.error('email'), true)} />
          </AuthField>
          <AuthField id={form.id('phone')} label="Số điện thoại Việt Nam" icon="call" hint="10 số, bắt đầu bằng 0" error={form.error('phone')} valid={form.valid('phone')}>
            <input {...form.input('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0901234567" className={authInputClass(!!form.error('phone'), true)} />
          </AuthField>
          <div className="flex flex-col gap-3">
            <PasswordInput id={form.id('password')} name="password" label="Mật khẩu" hint="12–64 ký tự" value={form.values.password} autoComplete="new-password" error={form.error('password')}
              shown={show} onToggle={setShow} onChange={(v) => form.set('password', v)} onBlur={form.input('password').onBlur} />
            <PasswordStrength password={form.values.password} personal={personal} />
          </div>
          <PasswordInput id={form.id('confirm')} name="confirm" label="Nhập lại mật khẩu" value={form.values.confirm} autoComplete="new-password" error={form.error('confirm')}
            shown={show} onToggle={setShow} onChange={(v) => form.set('confirm', v)} onBlur={form.input('confirm').onBlur} />
          {seller && <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-surface-container p-4"><legend className="px-2 font-label-md text-label-md text-primary">Hồ sơ đăng ký bán hàng</legend>
            <SellerApplicationFields type={type} setType={setType} defaultName={form.values.fullName} defaultPhone={normalizePhone(form.values.phone)} /></fieldset>}
          <ErrorMessage error={error} />
          <SubmitButton busy={busy} busyLabel="Đang gửi mã xác minh…">{seller ? 'Gửi hồ sơ & nhận mã xác minh' : 'Tiếp tục'}<Icon name="arrow_forward" className="text-[18px]" /></SubmitButton>
          <p className="text-center font-body-sm text-body-sm text-on-surface-variant">Đã có tài khoản? <Link to="login" className="text-primary font-label-md text-label-md hover:underline">Đăng nhập</Link></p>
        </form>
      </div>}
    </div>
  </div></AuthLayout>;
}
