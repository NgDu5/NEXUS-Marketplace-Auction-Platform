import type { ReactNode } from 'react';
import { AppFooter } from './AppFooter';
import { AppHeader, type HeaderSection } from './AppHeader';
import { AmbientBackground } from './AmbientBackground';

export function PublicShell({ active, children }: { active?: HeaderSection; children: ReactNode }) {
  return (
    <div className="min-h-screen relative flex flex-col bg-transparent text-[#f2f3ef] antialiased overflow-x-hidden selection:bg-[#c3a47b] selection:text-[#1d2019]">
      <AmbientBackground />
      {/* Sylva Ambient Background Lighting */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(64%_52%_at_27%_84%,rgba(232,238,222,0.055)_0%,rgba(232,238,222,0)_72%),radial-gradient(70%_60%_at_92%_8%,rgba(24,28,20,0.12)_0%,rgba(24,28,20,0)_68%)]" />

      {/* Ambient floor light */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(72%_44%_at_50%_117%,rgba(238,243,231,0.30)_0%,rgba(238,243,231,0.10)_42%,rgba(238,243,231,0.02)_72%,transparent_88%)]" />

      {/* Subtle column guide lines */}
      <div className="pointer-events-none fixed inset-0 z-0 max-w-[1600px] mx-auto px-6 hidden lg:grid grid-cols-4 gap-8 opacity-20">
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
