import { roleLabels, statusLabels, USERS_PAGE_SIZE } from '../model';
import type { AccountRow, RoleOption } from '../types';

interface AccountTableProps {
  rows: AccountRow[]; page: number; currentUserId?: string; editable: boolean; busy: boolean;
  roles: RoleOption[]; rolesReady: boolean;
  draftRole: (row: AccountRow) => string;
  onChooseRole: (row: AccountRow, role: string) => void;
  onAskConfirmation: (row: AccountRow) => void;
  onPage: (page: number) => void;
}

/** The account list with the one-role selector per row and the pager. Pure presentation: state lives in useAdminUsers. */
export function AccountTable({ rows, page, currentUserId, editable, busy, roles, rolesReady, draftRole, onChooseRole, onAskConfirmation, onPage }: AccountTableProps) {
  return <>
    {rows.length === 0 && <p>Không có tài khoản phù hợp.</p>}
    <div className="account-table-scroll"><table>
      <caption>Danh sách tài khoản · trang {page + 1}</caption>
      <thead><tr><th scope="col">Người dùng</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
      <tbody>{rows.map(row => {
        const own = row.id === currentUserId;
        const selected = draftRole(row);
        return <tr key={row.id}>
          <td><strong>{row.full_name}</strong><br />{row.email}{own && <p>Tài khoản của bạn</p>}</td>
          <td><span className="account-role">{roleLabels[row.role]}</span></td>
          <td>{statusLabels[row.status]}{row.role === 'SELLER' && <p>{row.seller_approved ? 'Seller đã duyệt' : 'Seller chờ duyệt'}</p>}</td>
          <td>{editable && !own ? <div className="account-role-control">
            <label>Đổi vai trò cho {row.email}<select disabled={busy || !rolesReady} value={selected}
              onChange={e => onChooseRole(row, e.target.value)}>
              <option value="" disabled>Chọn vai trò mới</option>
              {roles.map(role => <option key={role.code} value={role.code}>{roleLabels[role.code]}</option>)}
            </select></label>
            <button disabled={busy || !selected || selected === row.role} onClick={() => onAskConfirmation(row)}>Đổi vai trò</button>
          </div> : <span>{own ? 'Không tự đổi vai trò' : 'Chỉ xem'}</span>}</td>
        </tr>;
      })}</tbody>
    </table></div>
    <nav aria-label="Phân trang người dùng">
      <button disabled={busy || page === 0} onClick={() => onPage(page - 1)}>Trang trước</button>
      <span>Trang {page + 1}</span>
      <button disabled={busy || rows.length < USERS_PAGE_SIZE} onClick={() => onPage(page + 1)}>Trang sau</button>
    </nav>
  </>;
}
