import type { ReactNode } from 'react';
import { Icon } from '../../../shared/ui/Icon';

export function Kpi({ tone, label, value, code, note, icon }: { tone: 'primary' | 'secondary' | 'error' | 'tertiary'; label: string; value: number; code: string; note: ReactNode; icon: string }) {
  const c = { primary: 'text-primary', secondary: 'text-secondary', error: 'text-error', tertiary: 'text-tertiary' }[tone];
  return <div className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-2" data-kpi={code}><div className="flex items-center justify-between gap-2"><span className={`font-label-sm text-label-sm ${c}`}>{label}</span><Icon name={icon} className="text-outline" /></div><p><span className={`font-display-lg-mobile text-display-lg-mobile ${c}`}>{value}</span> <span className="font-label-md text-label-md text-on-surface-variant">món</span></p><div className="font-body-sm text-body-sm text-on-surface-variant">{note}</div></div>;
}
