import type { ReactNode } from 'react';

/** Page title for staff and admin screens: the heading, one line of context and, when a page has them, a few figures on the right. */
export function OpsHeader({ title, lead, stats, cols = 3 }: { title: string; lead?: string; stats?: ReactNode; cols?: 3 | 4 }) {
  return <section className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div className="min-w-0">
      <h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-balance">{title}</h1>
      {lead && <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">{lead}</p>}
    </div>
    {stats && <dl className={`grid shrink-0 gap-x-8 gap-y-3 ${cols === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>{stats}</dl>}
  </section>;
}

export const Stat = ({ label, value, sub, tone = 'text-primary' }: { label: string; value: number; sub: string; tone?: string }) => <div>
  <dt className="font-label-sm text-label-sm text-outline">{label}</dt>
  <dd className={`font-headline-md text-headline-md tabular-nums ${tone}`}>{value}</dd>
  <dd className="font-label-sm text-label-sm text-on-surface-variant">{sub}</dd>
</div>;
