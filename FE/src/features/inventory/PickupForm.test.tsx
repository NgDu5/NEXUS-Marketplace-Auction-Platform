import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PickupForm } from './components/PickupForm';
import type { PickupAddress } from './types';

const PROVINCES = [{ code: 'HN', name: 'Thành phố Hà Nội', supported: true }, { code: 'HCM', name: 'Thành phố Hồ Chí Minh', supported: true }];
const WARDS: Record<string, { code: string; name: string }[]> = { HCM: [{ code: 'HCM-001', name: 'Phường Bến Nghé' }, { code: '26740', name: 'Phường Sài Gòn' }] };
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

const legacy: PickupAddress = { id: 'p1', user_id: 'u1', label: 'Kho cũ', contact_name: 'Seller', contact_phone: '0900000001', address_line: 'Địa điểm lấy hàng giả A, Việt Nam', is_default: true, is_active: true, created_at: '', updated_at: '',
  province_code: null, province_name: null, ward_code: null, ward_name: null, street_line: null };

function mount(edit: PickupAddress | null, onSubmit: (data: Record<string, string>) => void = () => {}) {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.endsWith('/geo/provinces')) return json(PROVINCES);
    const m = /\/geo\/provinces\/([^/]+)\/wards/.exec(url);
    return json(m ? WARDS[decodeURIComponent(m[1])] ?? [] : []);
  }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <PickupForm edit={edit} formKey={0} busy={false} error={null} onCancel={() => {}} onSubmit={(e) => { e.preventDefault(); onSubmit(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>); }} />
  </QueryClientProvider>);
}

describe('seller pickup point form', () => {
  it('asks for the province and ward from lists, like the buyer address book, and offers the wards of the chosen province only', async () => {
    mount(null);
    expect(document.querySelector('textarea[name=address]')).toBeNull();
    expect((screen.getByTestId('pickup-ward') as HTMLSelectElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Thêm địa điểm' }) as HTMLButtonElement).disabled).toBe(true);
    await waitFor(() => expect(screen.getByRole('option', { name: 'Thành phố Hồ Chí Minh' })).toBeInTheDocument());
    fireEvent.change(screen.getByTestId('pickup-province'), { target: { value: 'HCM' } });
    await waitFor(() => expect(screen.getByRole('option', { name: 'Phường Bến Nghé' })).toBeInTheDocument());
    fireEvent.change(screen.getByTestId('pickup-ward'), { target: { value: 'HCM-001' } });
    expect((screen.getByRole('button', { name: 'Thêm địa điểm' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('sends province code, ward code and street, and tells the owner of an old free-text point to pick them', async () => {
    const sent: Record<string, string>[] = [];
    mount(legacy, (d) => sent.push(d));
    expect(screen.getByTestId('pickup-legacy')).toHaveTextContent('Địa điểm lấy hàng giả A');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Thành phố Hồ Chí Minh' })).toBeInTheDocument());
    fireEvent.change(screen.getByTestId('pickup-province'), { target: { value: 'HCM' } });
    await waitFor(() => expect(screen.getByRole('option', { name: 'Phường Sài Gòn' })).toBeInTheDocument());
    fireEvent.change(screen.getByTestId('pickup-ward'), { target: { value: '26740' } });
    fireEvent.change(document.querySelector('input[name=streetLine]')!, { target: { value: '12 Lê Lợi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
    expect(sent[0]).toMatchObject({ provinceCode: 'HCM', wardCode: '26740', streetLine: '12 Lê Lợi' });
  });
});
