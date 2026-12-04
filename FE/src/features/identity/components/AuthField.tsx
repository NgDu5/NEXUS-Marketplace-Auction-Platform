import type { ReactNode } from 'react';
import { Icon } from '../../../shared/ui/Icon';

interface FieldProps { id: string; label: string; icon: string; error?: string | null; valid?: boolean; hint?: string; required?: boolean; trailing?: ReactNode; children: ReactNode }

/** Label, input slot, leading icon, optional trailing control, and an error line tied to the input by aria-describedby. */
export function AuthField({ id, label, icon, error, valid, hint, required = true, trailing, children }: FieldProps) {
  return <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-3">
      <label htmlFor={id} className="font-label-md text-label-md text-on-surface">{label}{required && <span className="text-primary" aria-hidden="true"> *</span>}</label>
      {hint && <span className="font-label-sm text-label-sm text-on-surface-variant text-right">{hint}</span>}
    </div>
    <div className="relative">
      <Icon name={icon} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" />
      {children}
      {trailing ?? (valid && !error && <Icon name="check_circle" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-tertiary text-[20px] pointer-events-none" />)}
    </div>
    {error && <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-error font-body-sm text-body-sm"><Icon name="error" className="text-[16px] mt-0.5" />{error}</p>}
  </div>;
}

export function SubmitButton({ busy, busyLabel, children }: { busy: boolean; busyLabel: string; children: ReactNode }) {
  return <button type="submit" disabled={busy} aria-busy={busy} className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg tracking-wider uppercase hover:bg-primary-fixed transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed">
    {busy ? <><span className="w-4 h-4 rounded-full border-2 border-on-primary border-t-transparent animate-spin" aria-hidden="true" />{busyLabel}</> : children}
  </button>;
}
