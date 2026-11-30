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
import { AuthVisualPanel } from '../components/AuthVisualPanel';
import { useAuthForm } from '../hooks/useAuthForm';
import { photoProblem, readApplication, useApplicantType } from '../applicationForm';
import type { ApplicationDocument } from '../sellerApplications';
import type { LoginResult, OtpChallenge } from '../types';
import {
  NAME_MAX,
  normalizeEmail,
  normalizeName,
  normalizePhone,
  validateConfirm,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../validation';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

const REGISTER_GALLERY = [
  '/assets/living-vault/auth-register-1.jpg',
  '/assets/living-vault/auth-register-2.jpg',
  '/assets/living-vault/auth-register-3.jpg',
] as const;

export function RegisterPage() {
  const { query } = useRoute();
  const seller = query.get('type') === 'seller';
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [show, setShow] = useState(false);
  const [type, setType] = useApplicantType();
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const form = useAuthForm(
    { fullName: '', email: '', phone: '', password: '', confirm: '' },
    {
      fullName: (v) => validateFullName(v),
      email: (v) => validateEmail(v),
      phone: (v) => validatePhone(v),
      password: (v, all) => validatePassword(v, [all.fullName, all.email]),
      confirm: (v, all) => validateConfirm(v, all.password),
    }
  );

  const enter = (r: LoginResult) => {
    if (!r.token) throw new Error('Phản hồi đăng ký không hợp lệ.');
    saveToken(r.token, r.sessionId, r.refreshToken);
    go(query.get('next') ?? 'start');
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.submit()) return;
    if (!agreed) { setError(new Error('Bạn cần đồng ý Điều khoản sử dụng và Chính sách quyền riêng tư để đăng ký.')); return; }
    const element = formRef.current;
    if (seller && element && !element.checkValidity()) {
      element.reportValidity();
      return;
    }
    const missing = seller ? photoProblem(documents, type) : null;
    if (missing) { setError(new Error(missing)); return; }
    setBusy(true);
    setError(null);
    const account = {
      acceptTerms: true,
      fullName: normalizeName(form.values.fullName),
      email: normalizeEmail(form.values.email),
      phone: normalizePhone(form.values.phone),
      password: form.values.password,
    };
    try {
      const r =
        seller && element
          ? await registerSeller({
              ...account,
              accountType: 'SELLER',
              application: readApplication(element, type, documents),
            })
          : await register(account);
      if (r.challenge) setChallenge(r.challenge);
      else setDone(true);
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

  const personal = [form.values.fullName, form.values.email];

  return (
    <AuthLayout wide hideHeader>
      <div className="relative w-full rounded-[32px] sm:rounded-[36px] bg-[#1e231b]/92 backdrop-blur-2xl border border-white/12 shadow-[0_30px_70px_rgba(8,12,7,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            {/* Account Type Tabs */}
            <div className="flex flex-col gap-4 mb-6">
              <div
                role="tablist"
                aria-label="Loại tài khoản"
                className="inline-flex self-start rounded-full bg-black/40 border border-white/10 p-1.5 gap-1.5"
              >
                <Link
                  to="register"
                  className={`px-5 py-2 inline-flex items-center rounded-full text-xs font-medium tracking-wide transition-all ${
                    seller
                      ? 'text-white/60 hover:text-white'
                      : 'bg-gradient-to-b from-[#d6b68a] to-[#b39260] text-[#1a1e17] font-bold shadow-md'
                  }`}
                >
                  Tôi muốn mua
                </Link>
                <Link
                  to="register?type=seller"
                  className={`px-5 py-2 inline-flex items-center rounded-full text-xs font-medium tracking-wide transition-all ${
                    seller
                      ? 'bg-gradient-to-b from-[#d6b68a] to-[#b39260] text-[#1a1e17] font-bold shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  Tôi muốn bán
                </Link>
              </div>

              <div>
                <h1 className="font-serif text-3xl sm:text-4xl text-[#f4f5f1] font-normal tracking-tight mb-2">
                  {seller ? 'Đăng ký bán hàng & Ký gửi' : 'Đăng ký tài khoản người mua'}
                </h1>
                <p className="text-white/60 text-xs sm:text-sm font-light leading-relaxed max-w-xl">
                  {seller
                    ? 'Tạo tài khoản Người bán kèm hồ sơ thẩm định. Sau khi được duyệt, quý đối tác có thể mở phiên đấu và niêm yết sản phẩm độc bản.'
                    : 'Tài khoản Người mua cho phép tham gia trực tiếp các phiên đấu giá, mua ngay cổ vật và thanh toán bảo chứng.'}
                </p>
              </div>
            </div>

            {challenge ? (
              <div className="w-full">
                <OtpStep
                  challenge={challenge}
                  title="Xác minh email"
                  intro="Chúng tôi đã gửi mã xác minh tới"
                  submitLabel={seller ? 'Xác minh và gửi hồ sơ' : 'Xác minh và tạo tài khoản'}
                  backLabel="Sửa thông tin đăng ký"
                  onVerify={async (code) => enter(await verifyRegistration(challenge.challengeId, code))}
                  onBack={() => setChallenge(null)}
                />
              </div>
            ) : done ? (
              <div className="flex flex-col gap-5 py-6">
                <Notice
                  tone="ok"
                  title={seller ? 'Đã gửi hồ sơ đăng ký bán hàng' : 'Đã tạo tài khoản Người mua'}
                >
                  {seller
                    ? 'Đăng nhập để theo dõi trạng thái thẩm định hồ sơ. Quyền quản trị phiên đấu mở sau khi chuyên viên kiểm duyệt hoàn tất.'
                    : 'Chúc mừng quý khách đã gia nhập NEXUS. Vui lòng đăng nhập bằng email và mật khẩu vừa tạo.'}
                </Notice>
                <Link to="login" className="sylva-btn-liquid !h-12 w-full text-xs">
                  Đến trang đăng nhập
                  <Icon name="arrow_forward" className="text-[18px]" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {!seller && (
                  <>
                    <GoogleSignInButton onCredential={(c) => void withGoogle(c)} disabled={busy} />
                    <div className="relative flex items-center justify-center my-0.5">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                      </div>
                      <span className="relative px-4 text-[11px] uppercase tracking-wider text-white/40 bg-[#1e231b]">
                        Hoặc đăng ký thông tin
                      </span>
                    </div>
                  </>
                )}

                <form ref={formRef} className="flex flex-col gap-4" noValidate onSubmit={(e) => void submit(e)}>
                  {seller && (
                    <>
                      <h2 className="font-serif text-base text-[#dbc39c]">Hồ sơ đăng ký bán hàng</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <SellerApplicationFields type={type} setType={setType} documents={documents} setDocuments={setDocuments} />
                      </div>
                      <h2 className="font-serif text-base text-[#dbc39c] mt-2">Thông tin cá nhân & đăng nhập</h2>
                    </>
                  )}
                  <AuthField
                    id={form.id('fullName')}
                    label="Họ và tên đầy đủ"
                    icon="badge"
                    hint="Có dấu tiếng Việt"
                    error={form.error('fullName')}
                    valid={form.valid('fullName')}
                  >
                    <input
                      {...form.input('fullName')}
                      maxLength={NAME_MAX + 20}
                      autoComplete="name"
                      placeholder="Nguyễn Hoàng An"
                      className={authInputClass(!!form.error('fullName'), true)}
                    />
                  </AuthField>

                  <AuthField
                    id={form.id('email')}
                    label="Email giao dịch"
                    icon="alternate_email"
                    hint="Mã xác minh gửi về đây"
                    error={form.error('email')}
                    valid={form.valid('email')}
                  >
                    <input
                      {...form.input('email')}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="ten@vidu.vn"
                      className={authInputClass(!!form.error('email'), true)}
                    />
                  </AuthField>

                  <AuthField
                    id={form.id('phone')}
                    label="Số điện thoại"
                    icon="call"
                    hint="10 số, bắt đầu bằng 0"
                    error={form.error('phone')}
                    valid={form.valid('phone')}
                  >
                    <input
                      {...form.input('phone')}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0901234567"
                      className={authInputClass(!!form.error('phone'), true)}
                    />
                  </AuthField>

                  <div className="flex flex-col gap-2">
                    <PasswordInput
                      id={form.id('password')}
                      name="password"
                      label="Mật khẩu"
                      hint="12–64 ký tự"
                      value={form.values.password}
                      autoComplete="new-password"
                      error={form.error('password')}
                      shown={show}
                      onToggle={setShow}
                      onChange={(v) => form.set('password', v)}
                      onBlur={form.input('password').onBlur}
                    />
                    <PasswordStrength password={form.values.password} personal={personal} />
                  </div>

                  <PasswordInput
                    id={form.id('confirm')}
                    name="confirm"
                    label="Nhập lại mật khẩu"
                    value={form.values.confirm}
                    autoComplete="new-password"
                    error={form.error('confirm')}
                    shown={show}
                    onToggle={setShow}
                    onChange={(v) => form.set('confirm', v)}
                    onBlur={form.input('confirm').onBlur}
                  />

                  <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-relaxed text-white/75">
                    <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#c3a47b]" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setError(null); }} data-testid="accept-terms" />
                    <span>
                      Tôi đã đọc và đồng ý <a href="#/policies/terms" target="_blank" rel="noreferrer" className="text-[#dbc39c] underline">Điều khoản sử dụng</a>
                      {seller ? <>, <a href="#/policies/seller" target="_blank" rel="noreferrer" className="text-[#dbc39c] underline">Điều khoản người bán</a></> : null}
                      {' '}và <a href="#/policies/privacy" target="_blank" rel="noreferrer" className="text-[#dbc39c] underline">Chính sách quyền riêng tư</a>.
                    </span>
                  </label>

                  <ErrorMessage error={error} />

                  <SubmitButton busy={busy} busyLabel="Đang gửi mã xác minh…">
                    {seller ? 'Gửi hồ sơ & nhận mã xác minh' : 'Tiếp tục đăng ký'}
                    <Icon name="arrow_forward" className="text-[18px]" />
                  </SubmitButton>
                </form>
              </div>
            )}
          </div>

          <p className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-white/60">
            Đã có tài khoản?{' '}
            <Link to="login" className="text-[#dbc39c] font-medium hover:underline">
              Đăng nhập ngay
            </Link>
          </p>
        </div>

        {/* Right Visual Art Panel */}
        <div className="hidden lg:block lg:col-span-5 p-4 sm:p-5">
          <AuthVisualPanel
            title="Đồng hành cùng giới mộ điệu cổ vật tinh hoa."
            quote="Nền tảng quy tụ các nhà sưu tập danh giá, cung cấp trải nghiệm đấu giá trực tuyến bảo chứng và giao dịch độc bản."
            images={REGISTER_GALLERY}
          />
        </div>
      </div>
    </AuthLayout>
  );
}
