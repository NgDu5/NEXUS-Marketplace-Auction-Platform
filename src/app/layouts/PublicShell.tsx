import type { ReactNode } from 'react';
import { AppFooter } from './AppFooter';
import { AppHeader, type HeaderSection } from './AppHeader';
import { AmbientBackground } from './AmbientBackground';

export function PublicShell({ active, children }: { active?: HeaderSection; children: ReactNode }) {
  return (
    <div className="min-h-screen relative flex flex-col bg-transparent text-[#f2f3ef] antialiased overflow-x-hidden selection:bg-[#c3a47b] selection:text-[#1d2019]">
      <AmbientBackground />

      {/* Subtle column guide lines */}
      <div className="pointer-events-none fixed inset-0 z-0 max-w-[1600px] mx-auto px-6 hidden lg:grid grid-cols-4 gap-8 opacity-[0.08]">
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
      </div>

      {/* Sylva Floating Pill Dock */}
      <AppHeader active={active} />

      {/* Main Content */}
      <main className={`relative z-10 w-full flex-1 flex flex-col ${active === 'home' ? 'pt-0' : 'pt-28 sm:pt-32'}`}>
        {children}
      </main>

      {/* Sylva Footer */}
      <div className="relative z-10"><AppFooter /></div>
    </div>
  );
}
