import type { ReactNode } from 'react';
import { Icon } from '../../../shared/ui/Icon';

export function IconInput({ icon, label, hint, children }: { icon: string; label: ReactNode; hint?: string; children: ReactNode }) {
  return <label className="flex flex-col gap-1.5">
    <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider flex items-center justify-between"><span>{label}</span>{hint && <span className="font-label-sm text-label-sm text-outline normal-case tracking-normal">{hint}</span>}</span>
    <span className="relative group block"><span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors"><Icon name={icon} className="text-[20px]" /></span>{children}</span>
  </label>;
}
export const inputCls = 'w-full h-12 bg-surface-container-high rounded-lg pl-10 pr-4 text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-variant focus:ring-1 focus:ring-primary transition-colors';

export function RegisterField({ icon, label, hint, children }: { icon: string; label: string; hint?: string; children: ReactNode }) {
  return <label className="flex flex-col gap-space-xs"><span className="flex justify-between items-center font-label-md text-label-md text-on-surface"><span>{label} <span className="text-primary">*</span></span>{hint && <span className="font-label-sm text-label-sm text-on-surface-variant">{hint}</span>}</span><span className="relative block">{children}<Icon name={icon} className="absolute left-3.5 top-3 text-outline text-[20px] pointer-events-none" /></span></label>;
}
