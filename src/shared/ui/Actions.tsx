import { useState, type ReactNode } from 'react';
import type { QueryKey } from '@tanstack/react-query';
import { useAction } from '../hooks/useAction';
import { ErrorMessage } from './Feedback';
import { Icon } from './Icon';

export function ActionForm({ children, label = 'Lưu', icon, onSubmit, onChange, refresh, className = '', buttonClass = 'nx-btn', successText = 'Đã xử lý thành công.' }: { children: ReactNode; label?: string; icon?: string; onSubmit: (body: Record<string, string>) => Promise<unknown>; onChange?: () => void; refresh: readonly QueryKey[]; className?: string; buttonClass?: string; successText?: string | null }) {
  const action = useAction(refresh);
  return <form className={`flex flex-col gap-4 ${className}`} onChange={onChange} onSubmit={(e) => { e.preventDefault(); const body = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; action.mutate(() => onSubmit(body)); }}>
    {children}
    <ErrorMessage error={action.error} />
    {action.isSuccess && successText && <p className="text-tertiary font-body-sm text-body-sm" role="status">{successText}</p>}
    <button className={buttonClass} disabled={action.isPending} type="submit">{icon && <Icon name={icon} className="text-[18px]" />}{action.isPending ? 'Đang xử lý…' : label}</button>
  </form>;
}

export function ActionButton({ children, work, refresh, className = 'nx-btn', icon, confirm, successText = 'Đã xử lý.', disabled = false }: { children: ReactNode; work: () => Promise<unknown>; refresh: readonly QueryKey[]; className?: string; icon?: string; confirm?: string; successText?: string | null; disabled?: boolean }) {
  const action = useAction(refresh);
  const [asking, setAsking] = useState(false);
  const run = () => { setAsking(false); action.mutate(work); };
  return <div className="flex flex-col gap-1.5">
    {asking ? <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-surface-container px-3 py-2" role="alertdialog" aria-label={confirm}>
      <span className="font-body-sm text-body-sm text-on-surface">{confirm}</span>
      <button type="button" className="nx-btn h-9 px-3" onClick={run}>Xác nhận</button>
      <button type="button" className="nx-btn-ghost" onClick={() => setAsking(false)}>Không</button>
    </div> : <button type="button" className={className} disabled={disabled || action.isPending} onClick={() => (confirm ? setAsking(true) : run())}>{icon && <Icon name={icon} className="text-[18px]" />}{action.isPending ? 'Đang xử lý…' : children}</button>}
    <ErrorMessage error={action.error} />
    {action.isSuccess && successText && <small className="text-tertiary font-label-sm text-label-sm" role="status">{successText}</small>}
  </div>;
}
