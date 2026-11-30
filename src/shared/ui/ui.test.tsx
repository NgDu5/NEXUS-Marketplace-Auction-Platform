import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { vnd } from '../lib/format';
import { labels } from '../lib/labels';
import { ActionButton } from './Actions';
import { Checkbox } from './Checkbox';
import { ErrorMessage, QueryState } from './Feedback';

const wrap = (node: ReactNode, client = new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } })) =>
  <QueryClientProvider client={client}>{node}</QueryClientProvider>;

afterEach(() => { vi.unstubAllGlobals(); });

describe('Nexus UI boundary', () => {
  it('formats exact bigint VND beyond JS safe integer', () => {
    expect(vnd('9007199254740993')).toBe('9.007.199.254.740.993 ₫');
    expect(vnd('not-a-number')).toBe('—');
    expect(labels.UNKNOWN).toBe('Chờ đối soát');
  });

  it('renders loading, empty and an error without its request code', () => {
    const r = render(<QueryState pending error={null}>Hidden</QueryState>);
    expect(screen.getByRole('status')).toHaveTextContent('Đang tải');
    r.rerender(<QueryState pending={false} error={null} empty>Hidden</QueryState>);
    expect(screen.getByText('Chưa có dữ liệu phù hợp.')).toBeVisible();
    r.rerender(<ErrorMessage error={new ApiError(409, 'OUT_OF_STOCK', 'Hết hàng', 'request-123')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hết hàng');
    expect(screen.getByRole('alert')).not.toHaveTextContent('request-123');
  });

  it('disables action while unresolved then displays failure', async () => {
    let reject!: (e: Error) => void;
    const work = vi.fn(() => new Promise((_, r) => { reject = r; }));
    render(wrap(<ActionButton work={work} refresh={[['order', 'o1']]}>Đặt đơn</ActionButton>));
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByRole('button')).toBeDisabled());
    expect(work).toHaveBeenCalledTimes(1);
    reject(new ApiError(409, 'OUT_OF_STOCK', 'Không đủ tồn'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Không đủ tồn'));
    expect(screen.getByRole('button')).toBeEnabled();
  });

  it('confirm step is required before a destructive action runs', async () => {
    const work = vi.fn().mockResolvedValue({});
    render(wrap(<ActionButton work={work} refresh={[]} confirm="Hủy đơn này?">Hủy đơn</ActionButton>));
    fireEvent.click(screen.getByRole('button', { name: /Hủy đơn/ }));
    expect(work).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Không' }));
    expect(work).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Hủy đơn/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận' }));
    await waitFor(() => expect(work).toHaveBeenCalledTimes(1));
  });

  it('an action refreshes only the query prefixes it declares (success or failure)', async () => {
    const client = new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const work = vi.fn().mockRejectedValue(new ApiError(409, 'X', 'fail'));
    render(wrap(<ActionButton work={work} refresh={[['order', 'o1'], ['orders']]}>Chạy</ActionButton>, client));
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
    expect(invalidate.mock.calls.map(([f]) => f?.queryKey)).toEqual([['order', 'o1'], ['orders']]);
  });

  it('renders custom luxury Checkbox matching Living Vault palette and forwards accessible input state', () => {
    const onChange = vi.fn();
    render(
      <label className="flex items-center gap-2">
        <Checkbox checked={false} onChange={onChange} testId="custom-cb" />
        Chỉ hiện sản phẩm còn hàng
      </label>,
    );
    const input = screen.getByTestId('custom-cb') as HTMLInputElement;
    expect(input).not.toBeChecked();
    const box = input.nextElementSibling!;
    expect(box.className).toContain('bg-[#141A17]');
    expect(box.className).toContain('peer-checked:bg-[#D4B483]');
    expect(box.querySelector('svg')).not.toBeNull();
    fireEvent.click(input);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
