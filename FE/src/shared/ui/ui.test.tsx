import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { vnd } from '../lib/format';
import { labels } from '../lib/labels';
import { ActionButton } from './Actions';
import { Checkbox } from './Checkbox';
import { ErrorMessage, QueryState } from './Feedback';
import { MoneyInput } from './MoneyInput';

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

  it('MoneyInput keeps plain digits without duplicating on 5th+ keystroke while focused and formats on blur', () => {
    const onValue = vi.fn();
    render(<MoneyInput name="estimatedValue" defaultValue={2000000} onValue={onValue} data-testid="money" />);
    const input = screen.getByTestId('money') as HTMLInputElement;
    expect(input.value).toBe('2.000.000');

    // Focusing an existing formatted amount switches to editable digits without losing select-all
    input.focus();
    input.setSelectionRange(0, input.value.length);
    fireEvent.focus(input);
    expect(input.value).toBe('2000000');
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(7);
    expect(screen.getByTestId('money-preview')).toHaveTextContent('2.000.000 ₫');

    // Typing sequentially 1..7 digits never injects dots mid-typing or duplicates leading digits
    fireEvent.change(input, { target: { value: '', selectionStart: 0 } });
    for (const seq of ['2', '20', '200', '2000', '20000', '200000', '2000000']) {
      fireEvent.change(input, { target: { value: seq, selectionStart: seq.length } });
      expect(input.value).toBe(seq);
      expect(onValue).toHaveBeenLastCalledWith(seq);
    }
    expect(screen.getByTestId('money-preview')).toHaveTextContent('2.000.000 ₫');

    fireEvent.blur(input);
    expect(input.value).toBe('2.000.000');
    expect(screen.queryByTestId('money-preview')).toBeNull();
  });

  it('MoneyInput preserves caret when stripping non-digits, pasting formatted text, and composing via IME', () => {
    const onValue = vi.fn();
    render(<MoneyInput maxDigits={9} maxAmount={null} onValue={onValue} data-testid="money-ime" />);
    const input = screen.getByTestId('money-ime') as HTMLInputElement;
    input.focus();
    fireEvent.focus(input);

    // Pasting formatted VND string strips dots cleanly and restores caret at end
    fireEvent.change(input, { target: { value: '2.500.000', selectionStart: 9 } });
    expect(input.value).toBe('2500000');
    expect(input.selectionStart).toBe(7);

    // Typing an invalid character in the middle keeps caret right where the user edited
    fireEvent.change(input, { target: { value: '25a00000', selectionStart: 3 } });
    expect(input.value).toBe('2500000');
    expect(input.selectionStart).toBe(2);

    // Enforcing maxDigits drops excess digits cleanly when uncapped
    fireEvent.change(input, { target: { value: '1234567890', selectionStart: 10 } });
    expect(input.value).toBe('123456789');
    expect(input.selectionStart).toBe(9);

    // Active IME composition is never rewritten mid-composition, then cleaned on compositionEnd
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '123456789a', selectionStart: 10 } });
    expect(input.value).toBe('123456789a');
    fireEvent.compositionEnd(input, { target: { value: '123456789', selectionStart: 9 } });
    expect(input.value).toBe('123456789');

    // Programmatic unfocused change still formats cleanly
    fireEvent.blur(input);
    fireEvent.change(input, { target: { value: '500000' } });
    expect(input.value).toBe('500.000');
    expect(onValue).toHaveBeenLastCalledWith('500000');
  });

  it('MoneyInput caps input at 9 digits with shake warning and checks > 100.000.000 ₫ on Enter or blur', () => {
    vi.useFakeTimers();
    try {
      const onValue = vi.fn();
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <MoneyInput onValue={onValue} data-testid="money-cap" />
        </form>,
      );
      const input = screen.getByTestId('money-cap') as HTMLInputElement;
      input.focus();
      fireEvent.focus(input);

      // Up to 9 digits (even > 100.000.000) can be typed smoothly while focused
      fireEvent.change(input, { target: { value: '200000000', selectionStart: 9 } });
      expect(input.value).toBe('200000000');
      expect(onValue).toHaveBeenLastCalledWith('200000000');
      expect(input.getAttribute('aria-invalid')).toBeNull();
      expect(screen.queryByTestId('money-cap-limit-error')).toBeNull();

      // Typing a 10th digit is rejected immediately with shake + red frame + 9-digit warning,
      // and pressing Backspace right after still deletes cleanly
      fireEvent.change(input, { target: { value: '2000000005', selectionStart: 10 } });
      expect(input.value).toBe('200000000');
      expect(input.selectionStart).toBe(9);
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('data-limit-exceeded', 'digits');
      expect(input.className).toContain('!border-red-500');
      expect(input.parentElement?.classList.contains('nx-shake')).toBe(true);
      expect(screen.getByTestId('money-cap-limit-error')).toHaveTextContent('Chỉ nhập tối đa 9 chữ số.');

      fireEvent.change(input, { target: { value: '20000000', selectionStart: 8 } });
      expect(input.value).toBe('20000000');
      expect(onValue).toHaveBeenLastCalledWith('20000000');
      expect(screen.queryByTestId('money-cap-limit-error')).toBeNull();
      fireEvent.change(input, { target: { value: '200000000', selectionStart: 9 } });

      // Pressing Enter while > 100.000.000 blocks submit and triggers >100M warning + shake
      act(() => { vi.advanceTimersByTime(500); });
      expect(input.parentElement?.classList.contains('nx-shake')).toBe(false);
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onSubmit).not.toHaveBeenCalled();
      expect(input).toHaveAttribute('data-limit-exceeded', 'amount');
      expect(input.parentElement?.classList.contains('nx-shake')).toBe(true);
      expect(screen.getByTestId('money-cap-limit-error')).toHaveTextContent('Giá trị tối đa 100.000.000 ₫.');

      // Switching away (blur) while > 100.000.000 formats text, re-triggers shake, and keeps red error
      act(() => { vi.advanceTimersByTime(500); });
      fireEvent.blur(input);
      expect(input.value).toBe('200.000.000');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input.parentElement?.classList.contains('nx-shake')).toBe(true);
      expect(screen.getByTestId('money-cap-limit-error')).toHaveTextContent('Giá trị tối đa 100.000.000 ₫.');

      // Editing back to <= 100.000.000 clears the warning cleanly
      input.focus();
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '100000000', selectionStart: 9 } });
      expect(input.getAttribute('aria-invalid')).toBeNull();
      expect(screen.queryByTestId('money-cap-limit-error')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
