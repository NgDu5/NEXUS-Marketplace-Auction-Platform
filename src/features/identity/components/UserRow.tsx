import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { operationsKeys } from '../../operations/api';
import { assignRole, identityKeys, setUserStatus } from '../api';
import { maskEmail } from '../model';
import type { Role, Role_, UserRow as UserData } from '../types';
import { labels } from '../../../shared/lib/labels';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function UserRow({ u, roles, assign, self, open, onToggle }: { u: UserData; roles: readonly Role[]; assign: boolean; self: boolean; open: boolean; onToggle: () => void }) {
  const [picked, setPicked] = useState<string>(u.role);
  const client = useQueryClient();
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const offered = roles.filter((r) => r.is_active && (r.code !== 'SELLER' || r.code === u.role));
  const save = async () => { setBusy(true); setError(null); try { await assignRole(u.id, picked as Role_); await client.invalidateQueries({ queryKey: identityKeys.users }); onToggle(); } catch (e) { setError(e as Error); } finally { setBusy(false); } };
  const waiting = u.role === 'SELLER' && u.seller_approved === false;
  return <><tr data-user={u.email}><td><div className="flex items-center gap-3"><img src="/assets/stitch/avatar.svg" alt="" className="w-9 h-9 rounded-full" /><div><p className="font-label-lg text-label-lg">{u.full_name}{self && <span className="ml-2 nx-chip bg-primary/15 text-primary">Bạn</span>}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{u.email}</p></div></div></td><td><div className="flex flex-wrap gap-1"><span className="nx-chip bg-secondary-container/50 text-secondary">{labels[u.role] ?? u.role}</span>{waiting && <span className="nx-chip bg-tertiary/15 text-tertiary">Chờ duyệt bán hàng</span>}</div></td><td className="font-mono text-[12px] text-on-surface-variant"><span className="block">{maskEmail(u.email)}</span></td><td><Badge value={u.status} /></td>
    <td className="text-right"><div className="flex justify-end gap-2">{assign && !self && <button type="button" className="nx-btn-ghost" aria-expanded={open} onClick={onToggle}><Icon name="admin_panel_settings" className="text-[18px]" />Đổi vai trò</button>}{assign && !self && <ActionButton refresh={[identityKeys.users, operationsKeys.audit]} className="nx-btn-ghost" successText={null} confirm={u.status === 'ACTIVE' ? 'Khóa tài khoản và thu hồi mọi phiên?' : undefined} work={() => setUserStatus(u.id, u.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE')}>{u.status === 'ACTIVE' ? 'Khóa' : 'Mở lại'}</ActionButton>}</div></td></tr>
    {open && <tr><td colSpan={5} className="bg-surface-container"><div className="flex flex-col gap-3 py-2"><label className="nx-label max-w-xs">Vai trò của {u.full_name} (mỗi tài khoản một vai trò)<select className="nx-input h-11" value={picked} onChange={(e) => setPicked(e.target.value)}>{offered.map((r) => <option key={r.code} value={r.code}>{labels[r.code] ?? r.name} ({r.code})</option>)}</select></label><p className="font-body-sm text-body-sm text-on-surface-variant">Đổi vai trò sẽ đăng xuất tài khoản này khỏi mọi phiên; quyền mới có hiệu lực từ lần đăng nhập sau.</p><ErrorMessage error={error} /><div className="flex gap-2"><button type="button" className="nx-btn h-10" disabled={busy || picked === u.role} onClick={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu vai trò'}</button><button type="button" className="nx-btn-secondary h-10" onClick={() => { setPicked(u.role); onToggle(); }}>Hủy</button></div></div></td></tr>}
  </>;
}
