import type { ReactNode } from 'react';
import { AppHeader } from '../../../app/layouts/AppHeader';

export function AuthLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className="dark bg-surface font-body-md text-body-md text-on-surface min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-container">
    <AppHeader minimal />
    <main className="w-full flex-1 flex items-center justify-center p-4 sm:p-space-xl bg-surface-container-lowest">
      <div className={`w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} mx-auto py-8`}>{children}</div>
    </main>
    <footer className="w-full bg-surface-container-lowest py-space-lg"><div className="max-w-7xl mx-auto px-6 lg:px-12 text-center text-on-surface-variant font-label-sm text-label-sm tracking-wide"><p>Ví và thanh toán là số dư thử nghiệm / sandbox, không có tiền thật</p></div></footer>
  </div>;
}
