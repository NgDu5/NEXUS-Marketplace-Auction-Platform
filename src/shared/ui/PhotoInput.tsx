import type { ComponentPropsWithoutRef } from 'react';
import { Icon } from './Icon';

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'className'> & { selectedName?: string };

export function PhotoInput({ selectedName, disabled, ...props }: Props) {
  return <span className={`relative flex min-h-11 min-w-0 w-fit max-w-full items-center gap-2 rounded-lg border border-outline-variant px-3 font-medium text-on-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${disabled ? 'opacity-60' : 'hover:bg-surface-container-high'}`}>
    <input {...props} type="file" disabled={disabled}
      className="absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
    <Icon name="upload" className="text-[18px] shrink-0" />
    <span aria-hidden="true">Chọn ảnh</span>
    {selectedName && <span className="min-w-0 truncate text-on-surface-variant" title={selectedName}>{selectedName}</span>}
  </span>;
}
