import type { ReactNode } from 'react';

export function Eq({ label, value, sub, tone = 'text-on-surface' }: { label: string; value: ReactNode; sub: string; tone?: string }) { return <div className="rounded-lg bg-surface-container p-3"><p className="font-label-sm text-label-sm uppercase text-outline">{label}</p><p className={`font-headline-md text-headline-md ${tone}`}>{value}</p><p className="font-label-sm text-label-sm text-on-surface-variant">{sub}</p></div>; }

