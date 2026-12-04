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
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await assignRole(u.id, picked as Role_);
      await Promise.all([
        client.invalidateQueries({ queryKey: identityKeys.users }),
        client.invalidateQueries({ queryKey: operationsKeys.audit }),
      ]);
      onToggle();
    } catch (e) {
      setError(e as Error);
    } finally {
      setBusy(false);
    }
  };
  const waiting = u.role === 'SELLER' && u.seller_approved === false;
  return <>
    <tr data-user={u.email} role="row" className="max-xl:grid max-xl:grid-cols-[1fr_auto] max-xl:gap-2 max-xl:p-4">
      <td role="cell" className="min-w-0 max-xl:col-span-2 max-xl:!p-0">
        <div className="flex items-center gap-3">
          <img src="/assets/stitch/avatar.svg" alt="" className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 break-words">
            <p className="font-label-lg text-label-lg">{u.full_name}{self && <span className="ml-2 nx-chip bg-primary/15 text-primary">Bạn</span>}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{maskEmail(u.email)}</p>
          </div>
        </div>
      </td>
      <td role="cell" className="max-xl:!p-0">
        <div className="flex flex-wrap gap-1"><span className="nx-chip bg-secondary-container/50 text-secondary">{labels[u.role] ?? u.role}</span>{waiting && <span className="nx-chip bg-tertiary/15 text-tertiary">Chờ duyệt bán hàng</span>}</div>
      </td>
      <td role="cell" className="max-xl:!p-0"><Badge value={u.status} /></td>
      <td role="cell" className="max-xl:col-span-2 max-xl:!p-0">
        {assign && !self && <div className="flex flex-wrap gap-2 xl:justify-end">
          <button type="button" className="nx-btn-ghost min-h-11" aria-expanded={open} onClick={onToggle}><Icon name="admin_panel_settings" className="text-[18px]" />Đổi vai trò</button>
          <ActionButton refresh={[identityKeys.users, operationsKeys.audit]} className="nx-btn-ghost min-h-11" successText={null}
            confirm={u.status === 'ACTIVE' ? 'Khóa tài khoản và thu hồi mọi phiên?' : undefined}
            work={() => setUserStatus(u.id, u.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE')}>{u.status === 'ACTIVE' ? 'Khóa' : 'Mở lại'}</ActionButton>
        </div>}
      </td>
    </tr>
    {open && <tr role="row" className="max-xl:block"><td role="cell" colSpan={4} className="bg-surface-container max-xl:block">
      <div className="flex flex-col gap-3 py-2"><label className="nx-label max-w-xs">Vai trò của {u.full_name}<select className="nx-input h-11" value={picked} onChange={(e) => setPicked(e.target.value)}>{offered.map((r) => <option key={r.code} value={r.code}>{labels[r.code] ?? r.name}</option>)}</select></label><p className="font-body-sm text-body-sm text-on-surface-variant">Đổi vai trò sẽ đăng xuất tài khoản này khỏi mọi phiên. Quyền mới có hiệu lực từ lần đăng nhập sau.</p><ErrorMessage error={error} /><div className="flex gap-2"><button type="button" className="nx-btn h-10" disabled={busy || picked === u.role} onClick={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu vai trò'}</button><button type="button" className="nx-btn-secondary h-10" onClick={() => { setPicked(u.role); onToggle(); }}>Hủy</button></div></div>
    </td></tr>}
  </>;
}
