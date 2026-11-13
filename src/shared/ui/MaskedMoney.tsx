import { MASK, useBalanceMask } from '../hooks/useBalanceMask';
import { vnd } from '../lib/format';
import { Icon } from './Icon';

/** An amount that shows •••••• while the balances are hidden. */
export function MaskedMoney({ value, testId }: { value: unknown; testId?: string }) {
  const { hidden } = useBalanceMask();
  return <span data-testid={testId} data-masked={hidden ? 'true' : 'false'}>{hidden ? MASK + ' ₫' : vnd(value)}</span>;
}

/** The eye button that hides or shows every balance on the page. */
export function BalanceToggle({ className = '' }: { className?: string }) {
  const { hidden, toggle } = useBalanceMask();
  return <button type="button" onClick={toggle} className={'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-on-surface-variant hover:text-primary hover:bg-surface-container-high ' + className} aria-pressed={!hidden} aria-label={hidden ? 'Hiện số dư' : 'Ẩn số dư'} data-testid="balance-toggle">
    <Icon name={hidden ? 'visibility' : 'visibility_off'} className="text-[20px]" /><span className="font-label-sm text-label-sm">{hidden ? 'Hiện' : 'Ẩn'}</span>
  </button>;
}
