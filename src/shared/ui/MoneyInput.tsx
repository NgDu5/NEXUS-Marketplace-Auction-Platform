import { useState, type ComponentPropsWithoutRef } from 'react';

const dotted = (digits: string) => (digits ? new Intl.NumberFormat('vi-VN').format(Number(digits)) : '');

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> & {
  defaultValue?: string | number | null;
  /** The amount as plain digits, each time it changes. */
  onValue?: (digits: string) => void;
  maxDigits?: number;
};

/** An amount in VND that shows its thousands separators while typed. The submitted text keeps the dots; readers strip everything but digits. */
export function MoneyInput({ defaultValue, onValue, maxDigits = 9, ...props }: Props) {
  const [digits, setDigits] = useState(() => String(defaultValue ?? '').replace(/\D/g, ''));
  return <input {...props} type="text" inputMode="numeric" value={dotted(digits)} onChange={(e) => {
    const next = e.target.value.replace(/\D/g, '').slice(0, maxDigits);
    setDigits(next);
    onValue?.(next);
  }} />;
}
