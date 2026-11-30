import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../app/providers/SessionProvider';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/PasswordPages';

const initialize = vi.fn();
const renderButton = vi.fn();
vi.mock('./googleIdentity', () => ({ loadGoogleIdentity: () => Promise.resolve({ initialize, renderButton }) }));

const challenge = (purpose: string) => ({ challengeId: 'c-1', purpose, maskedEmail: 'a***@vidu.vn', expiresAt: '', resendAvailableAt: '', expiresInSeconds: 300, resendInSeconds: 60, resendsLeft: 5, codeLength: 6 });
type Route = (body: Record<string, unknown>) => { status?: number; body: unknown };
let calls: { path: string; body: Record<string, unknown> }[] = [];

function serve(routes: Record<string, Route>, google: { enabled: boolean; clientId: string | null } = { enabled: false, clientId: null }) {
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const path = String(url).replace('/api/v1', '');
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
    if (path === '/auth/providers') return new Response(JSON.stringify({ google, otp: { enabled: true, codeLength: 6 } }), { status: 200 });
    calls.push({ path, body });
    const route = routes[path];
    const r = route ? route(body) : { status: 404, body: { code: 'NOT_FOUND', detail: 'Không có.' } };
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { 'Content-Type': 'application/json' } });
  }));
}

function mount(page: React.ReactNode, hash: string) {
  window.location.hash = hash;
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider>{page}</SessionProvider></QueryClientProvider>);
}
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const otpBoxes = () => screen.getAllByRole('textbox').filter((b) => b.getAttribute('aria-label')?.startsWith('Chữ số'));
const pasteCode = (code: string) => fireEvent.paste(otpBoxes()[0], { clipboardData: { getData: () => code } });

beforeEach(() => { initialize.mockClear(); renderButton.mockClear(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('sign-in with the e-mail code step', () => {
  it('shows field errors only after leaving a field or submitting, and sends nothing while the form is invalid', async () => {
    serve({});
    mount(<LoginPage />, '#/login');
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.change(screen.getByLabelText(/Địa chỉ email/), { target: { value: 'ten' } });
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.blur(screen.getByLabelText(/Địa chỉ email/));
    expect(screen.getByRole('alert')).toHaveTextContent('Email chưa đúng định dạng');
    expect(screen.getByLabelText(/Địa chỉ email/)).toHaveAttribute('aria-invalid', 'true');
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByText('Vui lòng nhập mật khẩu.')).toBeInTheDocument();
    expect(calls.some((c) => c.path === '/auth/login')).toBe(false);
    expect(screen.getByLabelText(/Địa chỉ email/)).toHaveFocus();
  });

  it('asks for the code after the password, signs in with it and opens the workspace', async () => {
    serve({
      '/auth/login': () => ({ body: { challenge: challenge('LOGIN') } }),
      '/auth/login/verify': (b) => (b.code === '123456' ? { body: { token: 'tok', sessionId: 's-1', expiresAt: '' } } : { status: 422, body: { code: 'OTP_INVALID', detail: 'Mã xác minh không đúng. Bạn còn 4 lần thử.' } }),
    });
    mount(<LoginPage />, '#/login');
    type(/Địa chỉ email/, ' Ai.Do@Vidu.vn ');
    type(/^Mật khẩu/, 'mot-mat-khau-rat-dai');
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByTestId('otp-step')).toBeInTheDocument();
    expect(calls[0]).toEqual({ path: '/auth/login', body: { email: 'ai.do@vidu.vn', password: 'mot-mat-khau-rat-dai' } });
    expect(screen.getByText('a***@vidu.vn')).toBeInTheDocument();
    pasteCode('000000');
    expect(await screen.findByRole('alert')).toHaveTextContent('Bạn còn 4 lần thử');
    expect(sessionStorage.getItem('nexus.session')).toBeNull();
    pasteCode('123456');
    await waitFor(() => expect(sessionStorage.getItem('nexus.session')).toBe('tok'));
    expect(window.location.hash).toBe('#/start');
  });

  it('keeps signing in with the password alone when the server sends no challenge', async () => {
    serve({ '/auth/login': () => ({ body: { token: 'direct', sessionId: 's-2', expiresAt: '', credentialMode: 'OPAQUE_BEARER_SESSION' } }) });
    mount(<LoginPage />, '#/login');
    type(/Địa chỉ email/, 'buyer-a@nexus-demo.invalid');
    type(/^Mật khẩu/, 'NexusDemo!2026');
    fireEvent.submit(document.querySelector('form')!);
    await waitFor(() => expect(sessionStorage.getItem('nexus.session')).toBe('direct'));
  });

  it('shows and hides the password on request', () => {
    serve({});
    mount(<LoginPage />, '#/login');
    const field = screen.getByLabelText(/^Mật khẩu/);
    expect(field).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }));
    expect(field).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Ẩn mật khẩu' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Continue with Google', () => {
  it('is absent when the server has no client id, and the form still works', async () => {
    serve({}, { enabled: false, clientId: null });
    mount(<LoginPage />, '#/login');
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.queryByTestId('google-sign-in')).toBeNull();
    expect(initialize).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/Địa chỉ email/)).toBeInTheDocument();
  });

  it('renders Google\'s button for the configured client id and signs in with the credential it returns', async () => {
    serve({ '/auth/google': () => ({ body: { token: 'g-tok', sessionId: 'g-1', expiresAt: '' } }) }, { enabled: true, clientId: 'abc.apps.googleusercontent.com' });
    mount(<LoginPage />, '#/login');
    expect(await screen.findByTestId('google-sign-in')).toBeInTheDocument();
    await waitFor(() => expect(renderButton).toHaveBeenCalled());
    expect(renderButton.mock.calls[0][1]).toMatchObject({ text: 'continue_with', locale: 'vi' });
    const config = initialize.mock.calls[0][0] as { client_id: string; callback: (r: { credential: string }) => void };
    expect(config.client_id).toBe('abc.apps.googleusercontent.com');
    config.callback({ credential: 'id-token' });
    await waitFor(() => expect(sessionStorage.getItem('nexus.session')).toBe('g-tok'));
    expect(calls.find((c) => c.path === '/auth/google')?.body).toEqual({ credential: 'id-token' });
  });

  it('is not offered to people signing up as sellers (Google creates buyers only)', async () => {
    serve({}, { enabled: true, clientId: 'abc.apps.googleusercontent.com' });
    mount(<RegisterPage />, '#/register?type=seller');
    await waitFor(() => expect(fetch).not.toHaveBeenCalled());
    expect(screen.queryByTestId('google-sign-in')).toBeNull();
  });
});

describe('buyer sign-up', () => {
  const fill = (over: Partial<Record<'name' | 'email' | 'phone' | 'password' | 'confirm', string>> = {}) => {
    const v = { name: 'Nguyễn Hoàng An', email: 'an@vidu.vn', phone: '0901 234 567', password: 'Cà phê sữa đá 2026!', confirm: 'Cà phê sữa đá 2026!', ...over };
    type(/Họ và tên đầy đủ/, v.name); type(/Email giao dịch/, v.email); type(/Số điện thoại/, v.phone); type(/^Mật khẩu/, v.password); type(/Nhập lại mật khẩu/, v.confirm);
  };

  it('does not nag while typing, explains each problem after the field is left, and blocks submit', async () => {
    serve({});
    mount(<RegisterPage />, '#/register');
    type(/Số điện thoại/, '09012');
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.blur(screen.getByLabelText(/Số điện thoại/));
    expect(screen.getByRole('alert')).toHaveTextContent('10 số và bắt đầu bằng 0');
    type(/^Mật khẩu/, 'ngan');
    fireEvent.blur(screen.getByLabelText(/^Mật khẩu/));
    expect(await screen.findByText(/ít nhất 12 ký tự \(hiện có 4\)/)).toBeInTheDocument();
    fill({ phone: '0901234567', name: 'An 2', password: 'Cà phê sữa đá 2026!', confirm: 'khac' });
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByText(/chỉ gồm chữ cái/)).toBeInTheDocument();
    expect(screen.getByText('Mật khẩu nhập lại chưa khớp.')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('shows the strength meter and rule checklist, which update as the password grows', () => {
    serve({});
    mount(<RegisterPage />, '#/register');
    const meter = screen.getByTestId('password-strength');
    expect(meter).toHaveTextContent('Chưa nhập');
    type(/^Mật khẩu/, 'Cà phê sữa đá nóng 2026!');
    expect(meter).toHaveTextContent('Mạnh');
    expect(meter).toHaveTextContent('Dài 12–64 ký tự');
  });

  it('sends normalised data, waits for the e-mail code, then signs the new account in', async () => {
    serve({
      '/auth/register': () => ({ body: { message: 'Đã gửi mã.', challenge: challenge('REGISTER') } }),
      '/auth/register/verify': () => ({ body: { token: 'new-tok', sessionId: 'n-1', expiresAt: '' } }),
    });
    mount(<RegisterPage />, '#/register');
    fill();
    // nothing is sent until the terms are accepted
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByRole('alert')).toHaveTextContent('đồng ý Điều khoản sử dụng');
    expect(calls).toHaveLength(0);
    fireEvent.click(screen.getByTestId('accept-terms'));
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByTestId('otp-step')).toBeInTheDocument();
    expect(calls[0]).toEqual({ path: '/auth/register', body: { fullName: 'Nguyễn Hoàng An', email: 'an@vidu.vn', phone: '0901234567', password: 'Cà phê sữa đá 2026!', accountType: 'BUYER', acceptTerms: true } });
    expect(sessionStorage.getItem('nexus.session')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Sửa thông tin đăng ký/ }));
    expect(screen.getByLabelText(/Họ và tên đầy đủ/)).toHaveValue('Nguyễn Hoàng An');
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByTestId('otp-step')).toBeInTheDocument();
    pasteCode('123456');
    await waitFor(() => expect(sessionStorage.getItem('nexus.session')).toBe('new-tok'));
    expect(calls.find((c) => c.path === '/auth/register/verify')).toEqual({ path: '/auth/register/verify', body: { challengeId: 'c-1', code: '123456' } });
  });

  it('keeps the old create-then-sign-in message when the server runs without the code step', async () => {
    serve({ '/auth/register': () => ({ body: { id: 'u-1', message: 'Đã tạo tài khoản Người mua. Vui lòng đăng nhập.' } }) });
    mount(<RegisterPage />, '#/register');
    fill();
    fireEvent.click(screen.getByTestId('accept-terms'));
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByText('Đã tạo tài khoản Người mua')).toBeInTheDocument();
  });
});

describe('forgot password', () => {
  it('goes e-mail, code, new password, done — and never says whether the e-mail has an account', async () => {
    serve({
      '/auth/forgot-password': () => ({ body: { message: 'Nếu email đã đăng ký…', challenge: challenge('RESET') } }),
      '/auth/forgot-password/verify': () => ({ body: { token: 'reset-token', expiresAt: '' } }),
      '/auth/reset-password': () => ({ body: { message: 'ok' } }),
    });
    mount(<ForgotPasswordPage />, '#/forgot-password');
    type(/Email đăng nhập/, 'An@Vidu.vn');
    fireEvent.submit(document.querySelector('form')!);
    expect(await screen.findByTestId('otp-step')).toHaveTextContent('Nếu email này có tài khoản');
    pasteCode('654321');
    expect(await screen.findByTestId('reset-password')).toBeInTheDocument();
    type(/^Mật khẩu mới/, 'Mat khau moi rat dai 2026');
    type(/Nhập lại mật khẩu/, 'Mat khau moi rat dai 2026');
    fireEvent.submit(screen.getByTestId('reset-password'));
    expect(await screen.findByText('Đã đổi mật khẩu')).toBeInTheDocument();
    expect(calls.map((c) => c.path)).toEqual(['/auth/forgot-password', '/auth/forgot-password/verify', '/auth/reset-password']);
    expect(calls[0].body).toEqual({ email: 'an@vidu.vn' });
    expect(calls[2].body).toEqual({ token: 'reset-token', newPassword: 'Mat khau moi rat dai 2026' });
  });
});

describe('AuthVisualPanel 5s Carousel & Badge Removal', () => {
  it('removes top badges on LoginPage, cross-fades 3 slides every 5s with Ken Burns, and resets timer on indicator click', () => {
    vi.useFakeTimers();
    serve({});
    mount(<LoginPage />, '#/login');

    expect(screen.queryByText(/NEXUS VAULT/i)).toBeNull();
    expect(screen.queryByText(/Bảo Chứng Độc Bản VIP/i)).toBeNull();

    const panel = screen.getByTestId('auth-visual-panel');
    const imgs = panel.querySelectorAll('img');
    expect([...imgs].map((i) => i.getAttribute('src'))).toEqual([
      '/assets/living-vault/auth-login-1.jpg',
      '/assets/living-vault/auth-login-2.jpg',
      '/assets/living-vault/auth-login-3.jpg',
    ]);

    expect(screen.getByTestId('auth-slide-0')).toHaveAttribute('data-active', 'true');
    expect(imgs[0].className).toContain('nx-ken-burns');

    // Advances to slide 2 at 5000ms
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByTestId('auth-slide-1')).toHaveAttribute('data-active', 'true');
    expect(screen.getByTestId('auth-slide-0')).toHaveAttribute('data-active', 'false');

    // Clicking indicator pill 3 selects slide 2 immediately and resets the 5s countdown
    fireEvent.click(screen.getByRole('tab', { name: 'Xem ảnh minh họa 3 trên 3' }));
    expect(screen.getByTestId('auth-slide-2')).toHaveAttribute('data-active', 'true');

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByTestId('auth-slide-2')).toHaveAttribute('data-active', 'true');

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(screen.getByTestId('auth-slide-0')).toHaveAttribute('data-active', 'true');
  });

  it('removes top badges and wires the 3 Register artworks on both buyer and seller sign-up modes', () => {
    serve({});
    mount(<RegisterPage />, '#/register');
    expect(screen.queryByText(/NEXUS VAULT/i)).toBeNull();
    expect(screen.queryByText(/Di Sản Tuyển Chọn/i)).toBeNull();

    let imgs = screen.getByTestId('auth-visual-panel').querySelectorAll('img');
    expect([...imgs].map((i) => i.getAttribute('src'))).toEqual([
      '/assets/living-vault/auth-register-1.jpg',
      '/assets/living-vault/auth-register-2.jpg',
      '/assets/living-vault/auth-register-3.jpg',
    ]);

    mount(<RegisterPage />, '#/register?type=seller');
    const panels = screen.getAllByTestId('auth-visual-panel');
    imgs = panels[1].querySelectorAll('img');
    expect([...imgs].map((i) => i.getAttribute('src'))).toEqual([
      '/assets/living-vault/auth-register-1.jpg',
      '/assets/living-vault/auth-register-2.jpg',
      '/assets/living-vault/auth-register-3.jpg',
    ]);
  });
});
