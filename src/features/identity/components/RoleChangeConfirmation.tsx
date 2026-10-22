import { roleLabels } from '../model';
import type { Role } from '../types';
import type { RoleChange } from '../hooks/useAdminUsers';

interface RoleChangeConfirmationProps { change: RoleChange; busy: boolean; onConfirm: () => void; onCancel: () => void }

export function RoleChangeConfirmation({ change, busy, onConfirm, onCancel }: RoleChangeConfirmationProps) {
  return <aside className="account-confirmation" aria-label="Xác nhận đổi vai trò">
    <h2>Xác nhận đổi vai trò</h2>
    <p>{change.user.email}: {roleLabels[change.user.role]} → {roleLabels[change.role as Role]}</p>
    <p>Tài khoản này sẽ phải đăng nhập lại. Quyền sử dụng sẽ theo vai trò mới.</p>
    <button disabled={busy} onClick={onConfirm}>{busy ? 'Đang lưu…' : 'Xác nhận đổi vai trò'}</button>
    <button disabled={busy} onClick={onCancel}>Hủy</button>
  </aside>;
}
