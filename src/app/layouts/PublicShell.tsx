import type { ReactNode } from 'react';
import { AppFooter } from './AppFooter';
import { AppHeader, type HeaderSection } from './AppHeader';

export function PublicShell({ active, children }: { active?: HeaderSection; children: ReactNode }) {
  return <div className="dark bg-surface-container-lowest text-on-surface antialiased min-h-screen relative flex flex-col font-body-md text-body-md selection:bg-primary-container selection:text-on-primary-container">
    <div className="pointer-events-none fixed inset-x-0 top-0 h-[480px] bg-[radial-gradient(circle_at_50%_0%,rgba(170,152,232,0.08)_0%,rgba(9,9,15,0)_70%)] z-0" />
    <AppHeader active={active} />
    <main className="relative z-10 w-full flex-1 bg-transparent">{children}</main>
    <AppFooter />
  </div>;
}
