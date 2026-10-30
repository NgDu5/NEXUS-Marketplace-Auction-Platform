import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../app/providers/SessionProvider';
import { LoginPage } from './pages/LoginPage';

function mount(status: number, problem: Record<string, unknown>) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(problem), { status, headers: { 'Content-Type': 'application/problem+json' } })));
  window.location.hash = '#/login';
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider><LoginPage /></SessionProvider></QueryClientProvider>);
  fireEvent.change(document.querySelector('input[name=email]')!, { target: { value: 'ai-do@example.invalid' } });
  fireEvent.change(document.querySelector('input[name=password]')!, { target: { value: 'sai-mat-khau' } });
  fireEvent.submit(document.querySelector('form')!);
}
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('login errors', () => {
  it('a wrong e-mail or password says only that, with no technical request id', async () => {
    mount(401, { code: 'INVALID_CREDENTIALS', detail: 'Email hoặc mật khẩu không đúng.', requestId: '23fe9487-ecff-418d-b4fd-125cdcbc96b2' });
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent('Sai tên đăng nhập hoặc mật khẩu.');
    expect(screen.queryByText(/Mã yêu cầu/)).toBeNull();
  });
  it('any other failure keeps its own message and request id for support', async () => {
    mount(429, { code: 'TOO_MANY_REQUESTS', detail: 'Thử lại sau ít phút.', requestId: 'req-429' });
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Thử lại sau ít phút.'));
    expect(screen.getByRole('alert')).toHaveTextContent('Mã yêu cầu: req-429');
  });
});
