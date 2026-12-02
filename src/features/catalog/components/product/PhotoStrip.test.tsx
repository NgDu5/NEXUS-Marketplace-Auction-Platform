import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PhotoStrip } from './PhotoStrip';

describe('photos of one item', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the chosen angle large', () => {
    render(<PhotoStrip title="Bình gốm" images={['/assets/a.svg', '/assets/b.svg']} />);
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/a.svg');
    fireEvent.click(screen.getByRole('button', { name: 'Xem ảnh 2' }));
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/b.svg');
    expect(screen.getByRole('button', { name: 'Xem ảnh 2' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('offers no small pictures when there is only one', () => {
    render(<PhotoStrip title="Bình gốm" images={['/assets/a.svg']} />);
    expect(screen.queryByTestId('photo-strip')).toBeNull();
  });

  it('auto-cycles every 5s when multiple images exist and resets delay after manual click', () => {
    vi.useFakeTimers();
    render(<PhotoStrip title="Bình gốm" images={['/assets/a.svg', '/assets/b.svg', '/assets/c.svg']} autoPlayMs={5000} />);
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/a.svg');

    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/b.svg');

    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/c.svg');

    // Manual pick resets the 5s timer cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Xem ảnh 1' }));
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/a.svg');
    act(() => { vi.advanceTimersByTime(4999); });
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/a.svg');
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('img', { name: 'Bình gốm' })).toHaveAttribute('src', '/assets/b.svg');
  });
});
