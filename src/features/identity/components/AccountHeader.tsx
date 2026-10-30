import { Icon } from '../../../shared/ui/Icon';

export function AccountHeader({ crumb, title, lead }: { crumb: string; title: string; lead?: string }) {
  return <div className="relative overflow-hidden rounded-xl bg-surface-container-low px-6 md:px-8 py-8 mb-6">
    <nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant" aria-label="Breadcrumb"><span>Tài khoản</span><Icon name="chevron_right" className="text-[16px]" /><span className="text-primary">{crumb}</span></nav>
    <div className="mt-3 flex flex-col md:flex-row md:items-end justify-between gap-3"><div><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">{title}</h1>{lead && <p className="font-body-md text-body-md text-on-surface-variant mt-1">{lead}</p>}</div>
      </div>
  </div>;
}
