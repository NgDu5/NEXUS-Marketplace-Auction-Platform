import { useState, type ReactNode } from 'react';
import type { QueryKey } from '@tanstack/react-query';
import { useAction } from '../hooks/useAction';
import { ErrorMessage } from './Feedback';
import { Icon } from './Icon';

export function ReasonAction({ children, work, refresh, className = 'nx-btn-secondary', icon, placeholder = 'Lý do (bắt buộc)', submitLabel = 'Xác nhận', optional = false, minLength = 3 }: {
  children: ReactNode; work: (reason: string) => Promise<unknown>; refresh: readonly QueryKey[]; className?: string; icon?: string; placeholder?: string; submitLabel?: string; optional?: boolean; minLength?: number;
}) {
  const action = useAction(refresh);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  if (!open) return <button type="button" className={className} onClick={() => setOpen(true)}>{icon && <Icon name={icon} className="text-[18px]" />}{children}</button>;
  const ready = optional || reason.trim().length >= minLength;
  return <form className="flex flex-col gap-2 rounded-lg border border-primary/30 bg-surface-container p-3 w-full" onSubmit={(e) => { e.preventDefault(); if (ready) action.mutate(async () => { await work(reason.trim()); setOpen(false); setReason(''); }); }}>
    <textarea className="nx-input" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={placeholder} maxLength={1000} aria-label={placeholder} autoFocus />
    <ErrorMessage error={action.error} />
    <div className="flex gap-2 justify-end"><button type="button" className="nx-btn-ghost" onClick={() => setOpen(false)}>Hủy</button><button type="submit" className="nx-btn h-9 px-3" disabled={!ready || action.isPending}>{action.isPending ? 'Đang xử lý…' : submitLabel}</button></div>
  </form>;
}
