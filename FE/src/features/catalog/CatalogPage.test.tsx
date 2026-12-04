import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContext, type SessionState } from '../identity/hooks/useSession';
import { CatalogPage } from './pages/CatalogPage';

const guestSession: SessionState = {
  signed: false,
  pending: false,
  error: null,
  can: () => false,
  workspace: null,
  sellerReady: false,
};

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('CatalogPage UI refinements & custom checkbox filter', () => {
  it('omits GHN badge, uses single seamless underline on secondary links, and renders custom Checkbox for in-stock facet', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } })));
    window.location.hash = '#/catalog';

    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <SessionContext.Provider value={guestSession}>
          <CatalogPage />
        </SessionContext.Provider>
      </QueryClientProvider>,
    );

    expect(screen.queryByText(/Giao hàng bởi Giao Hàng Nhanh/i)).toBeNull();
    const heading = screen.getByRole('heading', { level: 1, name: 'Bộ sưu tập' });
    expect(heading).toBeInTheDocument();
    expect(heading.className).toContain('nx-page-title');
    expect(screen.queryByText(/giám tuyển/i)).toBeNull();

    const viewedLink = screen.getByRole('link', { name: /Sản phẩm đã xem/i });
    const savedLink = screen.getByRole('link', { name: /Tìm kiếm đã lưu/i });
    for (const link of [viewedLink, savedLink]) {
      expect(link.className).toContain('no-underline');
      expect(link.className).not.toContain('hover:underline');
      expect(link.className).toContain('after:scale-x-0');
    }

    const stockCheckbox = screen.getByTestId('in-stock-facet') as HTMLInputElement;
    expect(stockCheckbox.nextElementSibling?.className).toContain('peer-checked:bg-[#D4B483]');
    fireEvent.click(stockCheckbox);
    expect(window.location.hash).toContain('stock=1');
  });
});
