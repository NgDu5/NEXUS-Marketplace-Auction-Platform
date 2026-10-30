import type { ReactNode } from 'react';

export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8" data-testid="product-grid">{children}</div>;
}
