import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AddressForm } from './components/AddressForm';

const PROVINCES = [
  { code: 'DN', name: 'Thành phố Đà Nẵng', supported: true }, { code: 'HN', name: 'Thành phố Hà Nội', supported: true }, { code: '04', name: 'Tỉnh Cao Bằng', supported: true }, { code: 'HCM', name: 'Thành phố Hồ Chí Minh', supported: true },
];
const WARDS: Record<string, { code: string; name: string }[]> = {
  HN: [{ code: '00004', name: 'Phường Ba Đình' }, { code: '00001', name: 'Phường Hoàn Kiếm' }],
  DN: [{ code: '20194', name: 'Phường Hải Châu' }],
};
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

function mount(onSaved: (body: Record<string, unknown>) => void) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith('/geo/provinces')) return json(PROVINCES);
    const m = /\/geo\/provinces\/([^/]+)\/wards/.exec(url);
    if (m) return json(WARDS[decodeURIComponent(m[1])] ?? []);
    if (init?.method === 'POST') { onSaved(JSON.parse(String(init.body))); return json({ id: 'a1', label: 'Địa chỉ giao hàng' }); }
    return json([]);
  }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AddressForm first defaultName="Thái Nguyễn" defaultPhone="0900000010" /></QueryClientProvider>);
}

describe('delivery address form', () => {
  it('has no label field, offers the provinces in Vietnamese order and the wards of the chosen province only', async () => {
    mount(() => {});
    expect(screen.queryByText(/Nhãn/)).toBeNull();
    expect(document.querySelector('input[name=label]')).toBeNull();
    await waitFor(() => expect(screen.getAllByRole('option').length).toBeGreaterThan(4));
    const names = Array.from(document.querySelectorAll<HTMLOptionElement>('select[name=province] option')).slice(1).map((o) => o.textContent);
    expect(names).toEqual(['Thành phố Đà Nẵng', 'Tỉnh Cao Bằng', 'Thành phố Hà Nội', 'Thành phố Hồ Chí Minh'].sort((a, b) => a.replace(/^(Thành phố|Tỉnh)\s+/u, '').localeCompare(b.replace(/^(Thành phố|Tỉnh)\s+/u, ''), 'vi')));
    expect((document.querySelector('select[name=ward]') as HTMLSelectElement).disabled).toBe(true);
    fireEvent.change(document.querySelector('select[name=province]')!, { target: { value: 'HN' } });
    await waitFor(() => expect(screen.getByRole('option', { name: 'Phường Ba Đình' })).toBeInTheDocument());
    expect(screen.queryByRole('option', { name: 'Phường Hải Châu' })).toBeNull();
    expect(Array.from(document.querySelectorAll<HTMLOptionElement>('select[name=ward] option')).slice(1).map((o) => o.textContent)).toEqual(['Phường Ba Đình', 'Phường Hoàn Kiếm']);
  });

  it('sends the address without a label and resets the ward when the province changes', async () => {
    const saved: Record<string, unknown>[] = [];
    mount((b) => saved.push(b));
    await waitFor(() => expect(screen.getAllByRole('option').length).toBeGreaterThan(4));
    fireEvent.change(document.querySelector('select[name=province]')!, { target: { value: 'HN' } });
    await waitFor(() => expect(screen.getByRole('option', { name: 'Phường Ba Đình' })).toBeInTheDocument());
    fireEvent.change(document.querySelector('select[name=ward]')!, { target: { value: '00004' } });
    fireEvent.change(document.querySelector('select[name=province]')!, { target: { value: 'DN' } });
    expect((document.querySelector('select[name=ward]') as HTMLSelectElement).value).toBe('');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Phường Hải Châu' })).toBeInTheDocument());
    fireEvent.change(document.querySelector('select[name=ward]')!, { target: { value: '20194' } });
    fireEvent.change(document.querySelector('input[name=streetLine]')!, { target: { value: '12 Bạch Đằng' } });
    fireEvent.submit(document.querySelector('form')!);
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ recipientName: 'Thái Nguyễn', recipientPhone: '0900000010', provinceCode: 'DN', wardCode: '20194', streetLine: '12 Bạch Đằng', makeDefault: true });
    expect('label' in saved[0]).toBe(false);
  });
});
