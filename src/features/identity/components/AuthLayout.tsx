import type { ReactNode } from 'react';
import { AppHeader } from '../../../app/layouts/AppHeader';
import { Link } from '../../../shared/ui/Link';
import { Icon } from '../../../shared/ui/Icon';
import { AmbientBackground } from '../../../app/layouts/AmbientBackground';

export function AuthLayout({
  children,
  wide = false,
  hideHeader = false,
}: {
  children: ReactNode;
  wide?: boolean;
  hideHeader?: boolean;
}) {
  return (
    <div className="min-h-screen relative flex flex-col bg-transparent text-[#f2f3ef] antialiased overflow-x-hidden selection:bg-[#c3a47b] selection:text-[#1d2019]">
      <AmbientBackground />
      {/* Sylva Ambient Background Lighting */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(64%_52%_at_27%_84%,rgba(232,238,222,0.055)_0%,rgba(232,238,222,0)_72%),radial-gradient(70%_60%_at_92%_8%,rgba(24,28,20,0.12)_0%,rgba(24,28,20,0)_68%)]" />

      {/* Ambient floor light */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(72%_44%_at_50%_117%,rgba(238,243,231,0.25)_0%,rgba(238,243,231,0.08)_42%,rgba(238,243,231,0.01)_72%,transparent_88%)]" />

      {/* Subtle architectural column guide lines */}
      <div className="pointer-events-none fixed inset-0 z-0 max-w-[1600px] mx-auto px-6 hidden lg:grid grid-cols-4 gap-8 opacity-15">
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
        <div className="border-r border-white/10 h-full" />
      </div>

      {!hideHeader ? (
        <AppHeader minimal />
      ) : (
        <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 -mb-2">
          <Link
            to=""
            className="inline-flex items-center gap-2 text-xs font-medium text-white/60 hover:text-[#dbc39c] transition-colors group"
          >
            <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 group-hover:border-[#c3a47b]/30 transition-all">
              <Icon name="arrow_back" className="text-[16px]" />
            </span>
            <span className="tracking-wide">Về trang chủ</span>
          </Link>
        </header>
      )}

      <main className="relative z-10 w-full flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        <div className={`w-full ${wide ? 'max-w-6xl' : 'max-w-5xl'} mx-auto py-4 sm:py-6`}>
          {children}
        </div>
      </main>

      <footer className="relative z-10 w-full py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-white/40 font-light text-xs tracking-wide">
          <p>NEXUS Living Vault</p>
        </div>
      </footer>
    </div>
  );
}
