import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Pager } from './Pager';
import { pageNumbers } from '../lib/pageNumbers';

describe('page numbers', () => {
  it('lists every page when there are few, and marks the gaps when there are many', () => {
    expect(pageNumbers(0, 4)).toEqual([0, 1, null, 4]);
    expect(pageNumbers(2, 4)).toEqual([0, 1, 2, 3, 4]);
    expect(pageNumbers(5, 11)).toEqual([0, null, 4, 5, 6, null, 11]);
    expect(pageNumbers(0, 0)).toEqual([0]);
  });

  it('jumps straight to a numbered page', () => {
    const onPage = vi.fn();
    render(<Pager page={0} total={3} onPage={onPage} />);
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Trang 3' }));
    expect(onPage).toHaveBeenCalledWith(2);
  });

  it('without a total offers only the page known to exist next', () => {
    render(<Pager page={1} hasNext onPage={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Trang 3' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Trang 4' })).toBeNull();
  });
});
