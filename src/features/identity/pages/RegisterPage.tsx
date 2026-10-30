import { useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { register, registerSeller } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { RegisterField as L } from '../components/AuthFields';
import { PasswordField } from '../components/PasswordField';
import { SellerApplicationFields } from '../components/SellerApplicationFields';
import { readApplication, useApplicantType } from '../applicationForm';
import { passwordScore } from '../model';
import type { RegisterBody } from '../types';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function RegisterPage() {
  const { query } = useRoute();
  const seller = query.get('type') === 'seller';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [type, setType] = useApplicantType();
  const score = passwordScore(pw);
  const mismatch = confirm.length > 0 && confirm !== pw;
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (mismatch) return; setBusy(true); setError(null);
    const form = e.currentTarget;
    const b = Object.fromEntries(new FormData(form)) as unknown as RegisterBody;
    const account = { fullName: b.fullName, email: b.email, phone: b.phone, password: b.password };
    try {
      if (seller) await registerSeller({ ...account, accountType: 'SELLER', application: readApplication(form, type) }); else await register(account);
      setDone(true);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  const field = 'w-full h-12 bg-surface-container px-4 pl-11 rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-high focus:ring-1 focus:ring-primary transition-all font-body-md text-body-md';
  return <AuthLayout wide><div className="relative w-full overflow-hidden rounded-xl bg-surface-container-low shadow-2xl p-6 sm:p-10">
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
    <form className="relative z-10 flex flex-col gap-space-xl" onSubmit={(e) => void submit(e)}>
      <L icon="badge" label="Họ và tên đầy đủ" hint="Unicode tiếng Việt"><input name="fullName" required autoComplete="name" className={field} placeholder="Nguyễn Hoàng An" /></L>
      <L icon="alternate_email" label="Email giao dịch"><input name="email" type="email" required autoComplete="email" className={field} placeholder="ten@vidu.vn" /></L>
      <label className="flex flex-col gap-space-xs"><span className="flex justify-between items-center font-label-md text-label-md text-on-surface"><span>Số điện thoại Việt Nam <span className="text-primary">*</span></span><span className="font-label-sm text-label-sm text-on-surface-variant">10 số, bắt đầu bằng 0</span></span><span className="relative flex items-center"><span className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none text-primary font-label-md text-label-md"><Icon name="call" className="text-[18px]" /></span><input name="phone" required inputMode="tel" pattern="0[0-9]{9}" autoComplete="tel" className={field} placeholder="0901234567" /></span></label>
      <PasswordField field={field} pw={pw} setPw={setPw} show={show} setShow={setShow} score={score} />
      <L icon="lock_clock" label="Xác nhận mật khẩu"><input type={show ? 'text' : 'password'} required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" aria-invalid={mismatch} className={field + (mismatch ? ' ring-1 ring-error' : '')} /></L>
      {mismatch && <p className="-mt-4 font-body-sm text-body-sm text-error" role="alert">Mật khẩu xác nhận chưa khớp.</p>}
      {seller && <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-surface-container p-4"><legend className="px-2 font-label-md text-label-md text-primary">Hồ sơ đăng ký bán hàng</legend>
        <SellerApplicationFields type={type} setType={setType} /></fieldset>}
      <ErrorMessage error={error} />
      <button type="submit" disabled={busy || mismatch} className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-fixed transition-colors flex items-center justify-center gap-2 disabled:opacity-60">{busy ? 'Đang tạo tài khoản…' : seller ? 'Gửi hồ sơ & tạo tài khoản' : 'Tạo tài khoản'}<Icon name="arrow_forward" className="text-[18px]" /></button>
      <p className="text-center font-body-sm text-body-sm text-on-surface-variant">Đã có tài khoản? <Link to="login" className="text-primary font-label-md text-label-md hover:underline">Đăng nhập</Link></p>
    </form>}
  </div></AuthLayout>;
}
