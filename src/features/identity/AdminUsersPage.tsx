import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../../shared/api/client';
import { useSession } from './useSession';
import type { Role, UserStatus } from './types';

interface AccountRow {
  id: string; email: string; full_name: string; status: UserStatus;
  role: Role; seller_approved: boolean;
}
interface RoleOption { code: 'BUYER' | 'SUPPORT' | 'ADMIN'; name: string }
const labels: Record<Role, string> = { BUYER: 'Người mua', SELLER: 'Người bán', SUPPORT: 'Hỗ trợ', ADMIN: 'Quản trị' };
const statuses: Record<UserStatus, string> = { ACTIVE: 'Hoạt động', DISABLED: 'Đã khóa', DELETED: 'Đã xóa' };
const PAGE_SIZE = 25;

export function AdminUsersPage() {
  const { profile } = useSession();
  const editable = profile?.permissions.includes('USER.ASSIGN_ROLE') ?? false;
  const [rows, setRows] = useState<AccountRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<{ user: AccountRow; role: string } | null>(null);
  const listPath = `/users?q=${encodeURIComponent(filter)}&page=${page}&size=${PAGE_SIZE}`;

  useEffect(() => {
    const controller = new AbortController();
    api<AccountRow[]>(listPath, { signal: controller.signal })
      .then(data => { setRows(data); setDrafts({}); setConfirmation(null); setError(''); })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : String(e)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [listPath]);

  useEffect(() => {
    if (!editable) return;
    const controller = new AbortController();
    api<RoleOption[]>('/roles/assignable', { signal: controller.signal }).then(setRoles)
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : String(e)); });
    return () => controller.abort();
  }, [editable]);

  const reload = useCallback(async () => {
    const data = await api<AccountRow[]>(listPath);
    setRows(data); setDrafts({});
  }, [listPath]);

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setMessage('');
    if (filter === query.trim() && page === 0) {
      setLoading(true);
      void reload().catch(e => setError(e instanceof Error ? e.message : String(e))).finally(() => setLoading(false));
    } else { setLoading(true); setFilter(query.trim()); setPage(0); }
  };

  const save = async () => {
    if (!confirmation) return;
    const change = confirmation;
    setBusy(true); setError(''); setMessage('');
    try {
      await api(`/users/${change.user.id}/role`, { method: 'PUT', body: JSON.stringify({ role: change.role }) });
      setConfirmation(null);
      setMessage(`Đã đổi vai trò của ${change.user.email}. Các phiên đăng nhập cũ đã bị thu hồi.`);
      await reload();
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };

  return <section className="account-administration">
    <h1>Quản lý người dùng</h1>
    <p>Mỗi tài khoản có một vai trò. Người bán đăng ký và được duyệt qua hồ sơ bán hàng.</p>
    {!editable && <p>Bạn được xem danh sách; việc đổi vai trò cần quyền quản trị.</p>}
    <form className="account-search" onSubmit={search}>
      <label>Tìm theo tên hoặc email<input maxLength={200} value={query} onChange={e => setQuery(e.target.value)} /></label>
      <button disabled={busy}>Tìm kiếm</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {loading ? <p role="status">Đang tải danh sách…</p> : <>
      {rows.length === 0 && <p>Không có tài khoản phù hợp.</p>}
      <div className="account-table-scroll"><table>
        <caption>Danh sách tài khoản · trang {page + 1}</caption>
        <thead><tr><th scope="col">Người dùng</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
        <tbody>{rows.map(row => {
          const own = row.id === profile?.id;
          const selected = drafts[row.id] ?? (row.role === 'SELLER' ? '' : row.role);
          return <tr key={row.id}>
            <td><strong>{row.full_name}</strong><br />{row.email}{own && <p>Tài khoản của bạn</p>}</td>
            <td><span className="account-role">{labels[row.role]}</span></td>
            <td>{statuses[row.status]}{row.role === 'SELLER' && <p>{row.seller_approved ? 'Seller đã duyệt' : 'Seller chờ duyệt'}</p>}</td>
            <td>{editable && !own ? <div className="account-role-control">
              <label>Đổi vai trò cho {row.email}<select disabled={busy || !roles.length} value={selected}
                onChange={e => { setDrafts({ ...drafts, [row.id]: e.target.value }); setConfirmation(null); }}>
                <option value="" disabled>Chọn vai trò mới</option>
                {roles.filter(role => ['BUYER', 'SUPPORT', 'ADMIN'].includes(role.code)).map(role =>
                  <option key={role.code} value={role.code}>{labels[role.code]}</option>)}
              </select></label>
              <button disabled={busy || !selected || selected === row.role}
                onClick={() => { setConfirmation({ user: row, role: selected }); setError(''); }}>Đổi vai trò</button>
            </div> : <span>{own ? 'Không tự đổi vai trò' : 'Chỉ xem'}</span>}</td>
          </tr>;
        })}</tbody>
      </table></div>
      <nav aria-label="Phân trang người dùng">
        <button disabled={busy || page === 0} onClick={() => { setLoading(true); setPage(page - 1); }}>Trang trước</button>
        <span>Trang {page + 1}</span>
        <button disabled={busy || rows.length < PAGE_SIZE} onClick={() => { setLoading(true); setPage(page + 1); }}>Trang sau</button>
      </nav>
    </>}
    {confirmation && <aside className="account-confirmation" aria-label="Xác nhận đổi vai trò">
      <h2>Xác nhận đổi vai trò</h2>
      <p>{confirmation.user.email}: {labels[confirmation.user.role]} → {labels[confirmation.role as Role]}</p>
      <p>Tài khoản này sẽ phải đăng nhập lại. Quyền sử dụng sẽ theo vai trò mới.</p>
      <button disabled={busy} onClick={() => { void save(); }}>{busy ? 'Đang lưu…' : 'Xác nhận đổi vai trò'}</button>
      <button disabled={busy} onClick={() => setConfirmation(null)}>Hủy</button>
    </aside>}
  </section>;
}
