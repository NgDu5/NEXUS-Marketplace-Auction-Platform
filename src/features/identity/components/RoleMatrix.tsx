import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { operationsKeys } from '../../operations/api';
import { identityKeys, saveRolePermissions } from '../api';
import { ACTION_LABEL, RESOURCE_LABEL, roleName } from '../permissionLabels';
import type { Permission, Role } from '../types';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function RoleMatrix({ role, perms, editable }: { role: Role; perms: readonly Permission[]; editable: boolean }) {
  const initial = role.permissions;
  const [picked, setPicked] = useState<string[]>(initial);
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const codes = perms.map((p) => p.code);
  const domains = [...new Set(codes.map((c) => c.split('.')[0]))].sort();
  const actions = [...new Set(codes.map((c) => c.split('.').slice(1).join('.')))].sort((a, b) => (a === 'VIEW' ? -1 : b === 'VIEW' ? 1 : a.localeCompare(b)));
  const changed = picked.length !== initial.length || picked.some((p) => !initial.includes(p));
  const save = async () => { setBusy(true); setError(null); try { await saveRolePermissions(role.id, picked); await Promise.all([identityKeys.roles, identityKeys.me, operationsKeys.audit].map((queryKey) => client.invalidateQueries({ queryKey }))); } catch (e) { setError(e as Error); } finally { setBusy(false); } };
  return <div className="rounded-xl bg-surface-container-low overflow-hidden">
    <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"><div><h2 className="font-headline-md text-headline-md">{roleName(role)} <span className="font-mono text-[12px] text-outline">#{role.code}</span></h2><p className="font-body-sm text-body-sm text-on-surface-variant">{picked.length} / {codes.length} quyền được cấp{role.description ? ' · ' + role.description : ''}</p></div>{editable && <div className="flex gap-2"><button type="button" className="nx-btn-secondary h-10" disabled={!changed || busy} onClick={() => setPicked(initial)}>Hủy thay đổi</button><button type="button" className="nx-btn h-10" disabled={!changed || busy} onClick={() => void save()}><Icon name="verified" className="text-[18px]" />{busy ? 'Đang lưu…' : 'Lưu & áp dụng'}</button></div>}</div>
    <ErrorMessage error={error} className="mx-5 mb-3" />
    <div className="overflow-x-auto"><table className="nx-table w-full min-w-[900px]"><thead><tr><th>Nhóm tài nguyên</th>{actions.map((a) => <th key={a} className="text-center" title={a}>{ACTION_LABEL[a] ?? a}</th>)}</tr></thead><tbody>{domains.map((d) => <tr key={d}><td className="font-label-lg text-label-lg">{RESOURCE_LABEL[d] ?? d}<span className="block font-mono text-[11px] text-outline">{d}</span></td>{actions.map((a) => { const code = `${d}.${a}`; if (!codes.includes(code)) return <td key={a} className="text-center text-outline">—</td>; const on = picked.includes(code); return <td key={a} className="text-center"><Checkbox aria-label={code} checked={on} disabled={!editable} onChange={() => setPicked(on ? picked.filter((x) => x !== code) : [...picked, code])} /></td>; })}</tr>)}</tbody></table></div>
    <p className="px-5 py-3 font-label-sm text-label-sm text-outline">Thay đổi có hiệu lực ở yêu cầu kế tiếp của mọi phiên đang mở. {editable ? '' : 'Bạn chỉ có quyền xem (thiếu ROLE.UPDATE).'}</p>
  </div>;
}
