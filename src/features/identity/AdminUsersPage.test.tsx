import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AdminUsersPage } from './AdminUsersPage';
import { SessionContext, type IdentitySession } from './sessionContext';
import { IdentityGate } from './IdentityGate';
import type { Profile } from './types';
import { setSessionToken } from '../../shared/api/sessionToken';

const profile: Profile = {
  id: 'admin-test', email: 'admin@identity-tests.invalid', full_name: 'Admin test', phone: '0900000000',
  role: 'ADMIN', status: 'ACTIVE', version: 1, seller_approved: false, permissions: ['USER.LIST', 'USER.ASSIGN_ROLE'],
};
const buyer = { id: 'buyer-test', email: 'buyer@identity-tests.invalid', full_name: 'Buyer test', status: 'ACTIVE', role: 'BUYER', seller_approved: false };
const seller = { id: 'seller-test', email: 'seller@identity-tests.invalid', full_name: 'Seller test', status: 'ACTIVE', role: 'SELLER', seller_approved: true };
const roleChoices = [{ code: 'ADMIN', name: 'Admin' }, { code: 'BUYER', name: 'Buyer' }, { code: 'SUPPORT', name: 'Support' }];

function show(current = profile) {
  const session: IdentitySession = { profile: current, pending: false, error: '', refresh: vi.fn(), login: vi.fn(), logout: vi.fn() };
  render(<SessionContext.Provider value={session}><AdminUsersPage /></SessionContext.Provider>);
}

beforeEach(() => { localStorage.clear(); setSessionToken(null); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); setSessionToken(null); window.history.replaceState(null, '', '#/'); });

it('shows one role per row, no self edit, and no SELLER assignment option', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('/roles/assignable') ? roleChoices : [profile, buyer, seller]))));
  show();
  const row = (await screen.findByText(buyer.email)).closest('tr')!;
  expect(within(row).getAllByRole('cell')[1]).toHaveTextContent('Người mua');
  expect(within(row).getByRole('combobox')).not.toHaveAttribute('multiple');
  expect(within(row).queryByRole('option', { name: 'Người bán' })).not.toBeInTheDocument();
  expect(within(screen.getByText(profile.email).closest('tr')!).queryByRole('combobox')).not.toBeInTheDocument();
});

it('requires confirmation, posts exactly one role, and reloads the changed row', async () => {
  let assigned = false;
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'PUT') { assigned = true; return new Response(JSON.stringify({ id: buyer.id, role: 'SUPPORT' })); }
    return new Response(JSON.stringify(url.endsWith('/roles/assignable') ? roleChoices : [{ ...buyer, role: assigned ? 'SUPPORT' : 'BUYER' }]));
  });
  vi.stubGlobal('fetch', fetcher); show();
  const select = await screen.findByRole('combobox', { name: `Đổi vai trò cho ${buyer.email}` });
  await waitFor(() => expect(select).toBeEnabled());
  fireEvent.change(select, { target: { value: 'SUPPORT' } });
  fireEvent.click(screen.getByRole('button', { name: /^Đổi vai trò$/ }));
  expect(fetcher.mock.calls.filter(([, init]) => init?.method === 'PUT')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đổi vai trò' }));
  await screen.findByText(/Các phiên đăng nhập cũ đã bị thu hồi/);
  await waitFor(() => expect(screen.getByRole('combobox')).toHaveValue('SUPPORT'));
  const writes = fetcher.mock.calls.filter(([, init]) => init?.method === 'PUT');
  expect(writes).toHaveLength(1);
  expect(writes[0][0]).toBe('/api/v1/users/buyer-test/role');
  expect(JSON.parse(String(writes[0][1]?.body))).toEqual({ role: 'SUPPORT' });
});

it('lets support read the list without loading role choices or showing edit controls', async () => {
  const fetcher = vi.fn(async () => new Response(JSON.stringify([buyer])));
  vi.stubGlobal('fetch', fetcher); show({ ...profile, role: 'SUPPORT', permissions: ['USER.LIST'] });
  await screen.findByText(buyer.email);
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  expect(screen.getByText('Chỉ xem')).toBeInTheDocument();
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('reports a rejected change and keeps the existing role', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'PUT') return new Response(JSON.stringify({ detail: 'Phải giữ quản trị viên hoạt động.', code: 'LAST_ADMIN_REQUIRED' }), { status: 409 });
    return new Response(JSON.stringify(url.endsWith('/roles/assignable') ? roleChoices : [buyer]));
  }));
  show();
  const select = await screen.findByRole('combobox');
  await waitFor(() => expect(select).toBeEnabled());
  fireEvent.change(select, { target: { value: 'ADMIN' } });
  fireEvent.click(screen.getByRole('button', { name: /^Đổi vai trò$/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đổi vai trò' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Phải giữ quản trị viên hoạt động.');
  const row = screen.getByText(buyer.email).closest('tr')!;
  expect(within(row).getAllByRole('cell')[1]).toHaveTextContent('Người mua');
});

it('searches literal email text and resets pagination', async () => {
  const fetcher = vi.fn<(url: string) => Promise<Response>>(async () => new Response(JSON.stringify([buyer])));
  vi.stubGlobal('fetch', fetcher); show({ ...profile, permissions: ['USER.LIST'] });
  await screen.findByText(buyer.email);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'buyer+test@example.test' } });
  fireEvent.click(screen.getByRole('button', { name: 'Tìm kiếm' }));
  await waitFor(() => expect(fetcher.mock.calls.at(-1)?.[0]).toContain('q=buyer%2Btest%40example.test&page=0&size=25'));
});

it('opens the integrated admin route and clears the signed-in UI after a revoked-session response', async () => {
  window.history.replaceState(null, '', '#/admin/users');
  localStorage.setItem('nexus.identity.token', 'fake-admin-component-token');
  const fetcher = vi.fn(async (url: string) => {
    if (url.endsWith('/me')) return new Response(JSON.stringify(profile));
    if (url.endsWith('/roles/assignable')) return new Response(JSON.stringify(roleChoices));
    return new Response(JSON.stringify({ detail: 'Phiên đã bị thu hồi.' }), { status: 401 });
  });
  vi.stubGlobal('fetch', fetcher);
  render(<IdentityGate><p>Homepage</p></IdentityGate>);
  expect(await screen.findByRole('link', { name: /^Đăng nhập$/ })).toBeInTheDocument();
  expect(localStorage.getItem('nexus.identity.token')).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Quản lý người dùng' })).not.toBeInTheDocument();
});
