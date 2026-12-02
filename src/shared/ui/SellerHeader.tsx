import type { ReactNode } from 'react';
import { Icon } from './Icon';
export function SellerHeader({ crumb, title, titleAside, lead, actions }: { crumb: string; title: string; titleAside?: ReactNode; lead?: string; actions?: ReactNode }) {
  return <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6"><div><nav className="flex items-center gap-2 font-label-sm text-label-sm uppercase text-on-surface-variant" aria-label="Breadcrumb"><span>Người bán</span><Icon name="chevron_right" className="text-[14px]" /><span className="text-primary">{crumb}</span></nav><div className="mt-2 flex flex-wrap items-center gap-2.5"><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">{title}</h1>{titleAside}</div>{lead && <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">{lead}</p>}</div>{actions && <div className="flex flex-wrap gap-3">{actions}</div>}</div>;
}
