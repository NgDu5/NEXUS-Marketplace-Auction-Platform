import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { Icon } from './Icon';

export function ErrorMessage({ error, className = '' }: { error: Error | null | undefined; className?: string }) {
  if (!error) return null;
  return <div className={`flex items-start gap-2 rounded-lg border border-error/40 bg-error-container/20 px-3 py-2 text-error font-body-sm text-body-sm ${className}`} role="alert">
    <Icon name={error instanceof ApiError && error.outcomeUnknown ? 'sync_problem' : 'error'} className="text-[18px] mt-0.5" />
    <p>{error.message}</p>
  </div>;
}

export function Notice({ tone = 'info', title, children, className = '' }: { tone?: 'info' | 'warn' | 'error' | 'ok'; title?: string; children: ReactNode; className?: string }) {
  const map = { info: ['info', 'border-secondary/30 bg-secondary-container/20 text-on-surface'], warn: ['warning', 'border-primary/40 bg-primary/10 text-on-surface'], error: ['report', 'border-error/40 bg-error-container/20 text-on-surface'], ok: ['check_circle', 'border-tertiary/30 bg-tertiary/10 text-on-surface'] } as const;
  const [icon, cls] = map[tone];
  return <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 ${cls} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
    <Icon name={icon} className={`text-[20px] ${tone === 'error' ? 'text-error' : tone === 'warn' ? 'text-primary' : tone === 'ok' ? 'text-tertiary' : 'text-secondary'}`} />
    <div className="font-body-sm text-body-sm text-on-surface-variant">{title && <p className="font-label-lg text-label-lg text-on-surface mb-0.5">{title}</p>}{children}</div>
  </div>;
}

export function QueryState({ pending, error, empty = false, emptyText = 'Chưa có dữ liệu phù hợp.', onRetry, children }: { pending: boolean; error: Error | null; empty?: boolean; emptyText?: ReactNode; children: ReactNode; onRetry?: () => void }) {
  if (pending) return <div role="status" className="flex items-center gap-2 py-10 justify-center text-on-surface-variant font-body-sm text-body-sm"><span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />Đang tải dữ liệu…</div>;
  if (error) return <div className="my-4 space-y-2"><ErrorMessage error={error} />
    {onRetry && <button type="button" onClick={onRetry} className="nx-btn-secondary min-h-11">Tải lại dữ liệu</button>}
  </div>;
  if (empty) return <div className="flex flex-col items-center gap-2 py-10 text-center text-on-surface-variant font-body-md text-body-md">
    <Icon name="inventory" className="text-[32px] text-outline" />
    <div>{emptyText}</div>
  </div>;
  return <>{children}</>;
}
