import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PhotoStrip } from './PhotoStrip';

describe('photos of one item', () => {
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
});
