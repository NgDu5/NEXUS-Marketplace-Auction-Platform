import type { MouseEventHandler, ReactNode } from 'react';

export function Link({
  to,
  children,
  className = '',
  ariaLabel,
  current,
  onClick,
  testId,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  current?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  testId?: string;
}) {
  return (
    <a
      className={className}
      href={'#/' + to}
      aria-label={ariaLabel}
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      data-testid={testId}
    >
      {children}
    </a>
  );
}
