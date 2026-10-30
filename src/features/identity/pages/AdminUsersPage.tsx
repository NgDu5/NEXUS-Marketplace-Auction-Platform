import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { auditQuery } from '../../operations/api';
import { rolesQuery, USERS_PAGE, usersQuery } from '../api';
import { UserAdminAside } from '../components/UserAdminAside';
import { UserFilters } from '../components/UserFilters';
import { UserRow } from '../components/UserRow';
import { filterUsers, recentAccountAudit, userCounts, type UserTab } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader, Stat } from '../../../shared/ui/OpsHeader';

export function AdminUsersPage() {
  const { can, me } = useSession();
  const roles = useQuery(rolesQuery(can('ROLE.LIST')));
  const audit = useQuery(auditQuery({ enabled: can('AUDIT_LOG.VIEW') }));
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<UserTab>('all');
  const [page, setPage] = useState(0);
  const users = useQuery(usersQuery(q.trim(), tab === 'DISABLED' ? 'DISABLED' : '', tab === 'all' || tab === 'DISABLED' ? '' : tab, page));
  const [open, setOpen] = useState<string | null>(null);
  const assign = can('USER.ASSIGN_ROLE');
  const everyone = users.data ?? [];
  const counts = userCounts(everyone);
  const list = filterUsers(everyone, q, tab);
  const recent = recentAccountAudit(audit.data ?? []);
  return <>
    <OpsHeader cols={4} title="Quản trị người dùng & vai trò" stats={<><Stat label="Tài khoản" value={everyone.length} sub="Trong trang này" /><Stat label="Người bán" value={counts.SELLER} sub="Vai trò Người bán" tone="text-secondary" /><Stat label="Bị khóa" value={counts.DISABLED} sub="Phiên đã thu hồi" tone="text-error" /><Stat label="Vai trò" value={roles.data?.length ?? 0} sub="Mỗi tài khoản một vai trò" /></>} />
    {!assign && <Notice tone="info" className="mb-4">Tài khoản của bạn chỉ có quyền xem danh sách (USER.LIST). Đổi vai trò cần USER.ASSIGN_ROLE.</Notice>}
    <UserFilters q={q} setQ={(v) => { setQ(v); setPage(0); }} tab={tab} setTab={(t) => { setTab(t); setPage(0); }} counts={counts} />
    <QueryState pending={users.isPending} error={users.error} empty={!list.length}>
      <div className="rounded-xl bg-surface-container-low overflow-x-auto"><table className="nx-table w-full min-w-[980px]"><thead><tr><th>Thành viên / ID định danh</th><th>Vai trò</th><th>Email (che mờ)</th><th>Trạng thái</th><th className="text-right">Thao tác</th></tr></thead><tbody>{list.map((u) => <UserRow key={u.id} u={u} roles={roles.data ?? []} assign={assign} self={me?.id === u.id} open={open === u.id} onToggle={() => setOpen(open === u.id ? null : u.id)} />)}</tbody></table></div>
      <p className="mt-3 font-label-sm text-label-sm text-on-surface-variant">Hiển thị {list.length} trong {everyone.length} tài khoản (trang {page + 1}; tìm kiếm và lọc chạy trên máy chủ).</p>
      <div className="flex justify-between mt-3"><button type="button" className="nx-btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><button type="button" className="nx-btn-secondary" disabled={everyone.length < USERS_PAGE} onClick={() => setPage(page + 1)}>Trang sau</button></div>
    </QueryState>
    <UserAdminAside canAudit={can('AUDIT_LOG.VIEW')} recent={recent} />
  </>;
}
