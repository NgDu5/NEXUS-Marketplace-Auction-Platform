import { AccountTable } from '../components/AccountTable';
import { RoleChangeConfirmation } from '../components/RoleChangeConfirmation';
import { useAdminUsers } from '../hooks/useAdminUsers';

export function AdminUsersPage() {
  const users = useAdminUsers();
  return <section className="account-administration">
    <h1>Quản lý người dùng</h1>
    <p>Mỗi tài khoản có một vai trò. Người bán đăng ký và được duyệt qua hồ sơ bán hàng.</p>
    {!users.editable && <p>Bạn được xem danh sách; việc đổi vai trò cần quyền quản trị.</p>}
    <form className="account-search" onSubmit={users.search}>
      <label>Tìm theo tên hoặc email<input maxLength={200} value={users.query} onChange={e => users.setQuery(e.target.value)} /></label>
      <button disabled={users.busy}>Tìm kiếm</button>
    </form>
    {users.error && <p role="alert">{users.error}</p>}
    {users.message && <p role="status">{users.message}</p>}
    {users.loading ? <p role="status">Đang tải danh sách…</p> : <AccountTable
      rows={users.rows} page={users.page} currentUserId={users.profile?.id} editable={users.editable} busy={users.busy}
      roles={users.roles} rolesReady={users.rolesReady} draftRole={users.draftRole}
      onChooseRole={users.chooseRole} onAskConfirmation={users.askConfirmation} onPage={users.goToPage} />}
    {users.confirmation && <RoleChangeConfirmation change={users.confirmation} busy={users.busy}
      onConfirm={() => { void users.save(); }} onCancel={users.cancelConfirmation} />}
  </section>;
}
