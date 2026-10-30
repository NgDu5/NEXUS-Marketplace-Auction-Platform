import type { ReactNode } from 'react';
export function Link({ to, children, className = '', ariaLabel, current }: { to: string; children: ReactNode; className?: string; ariaLabel?: string; current?: boolean }) {
  return <a className={className} href={'#/' + to} aria-label={ariaLabel} aria-current={current ? 'page' : undefined}>{children}</a>;
}
