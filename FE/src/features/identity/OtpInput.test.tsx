import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { OtpInput } from './components/OtpInput';

function Harness({ onComplete }: { onComplete: (code: string) => void }) {
  const [value, setValue] = useState('');
  return <OtpInput value={value} onChange={setValue} onComplete={onComplete} />;
}
const boxes = () => screen.getAllByRole('textbox') as HTMLInputElement[];

describe('OTP input', () => {
  it('is six numeric boxes with a group label, a one-time-code hint on the first and the first one focused', () => {
    render(<Harness onComplete={vi.fn()} />);
    expect(screen.getByRole('group', { name: /6 chữ số/ })).toBeInTheDocument();
    expect(boxes()).toHaveLength(6);
    expect(boxes()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(boxes().every((b) => b.getAttribute('inputmode') === 'numeric')).toBe(true);
    expect(boxes()[0]).toHaveFocus();
  });

  it('moves to the next box after each digit, ignores letters and completes on the sixth', () => {
    const done = vi.fn();
    render(<Harness onComplete={done} />);
    fireEvent.change(boxes()[0], { target: { value: 'a' } });
    expect(boxes()[0].value).toBe('');
    '123456'.split('').forEach((d, i) => fireEvent.change(boxes()[i], { target: { value: d } }));
    expect(boxes().map((b) => b.value).join('')).toBe('123456');
    expect(done).toHaveBeenCalledExactlyOnceWith('123456');
  });

  it('spreads a pasted code (with spaces or dashes) over the boxes and completes at once', () => {
    const done = vi.fn();
    render(<Harness onComplete={done} />);
    fireEvent.paste(boxes()[2], { clipboardData: { getData: () => '123 456' } });
    expect(boxes().map((b) => b.value).join('')).toBe('123456');
    expect(done).toHaveBeenCalledWith('123456');
  });

  it('takes an auto-filled whole code typed into the first box', () => {
    const done = vi.fn();
    render(<Harness onComplete={done} />);
    fireEvent.change(boxes()[0], { target: { value: '654321' } });
    expect(boxes().map((b) => b.value).join('')).toBe('654321');
    expect(done).toHaveBeenCalledWith('654321');
  });

  it('Backspace on an empty box clears the previous digit and steps back; arrows move without changing anything', () => {
    render(<Harness onComplete={vi.fn()} />);
    '123'.split('').forEach((d, i) => fireEvent.change(boxes()[i], { target: { value: d } }));
    expect(boxes()[3]).toHaveFocus();
    fireEvent.keyDown(boxes()[3], { key: 'Backspace' });
    expect(boxes().map((b) => b.value).join('')).toBe('12');
    expect(boxes()[2]).toHaveFocus();
    fireEvent.keyDown(boxes()[2], { key: 'ArrowLeft' });
    expect(boxes()[1]).toHaveFocus();
    fireEvent.keyDown(boxes()[1], { key: 'End' });
    expect(boxes()[5]).toHaveFocus();
    expect(boxes().map((b) => b.value).join('')).toBe('12');
  });
});
