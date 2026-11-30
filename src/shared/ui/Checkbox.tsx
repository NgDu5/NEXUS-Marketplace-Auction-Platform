import type { InputHTMLAttributes } from 'react';

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  testId?: string;
};

/**
 * Custom luxury checkbox aligned with the NEXUS Living Vault palette:
 * Deep obsidian-moss box (`#141A17`), hairline Champagne Gold border (`#D4B483/45`),
 * `#D4B483` checked fill with crisp `#0B0F0D` checkmark SVG, smooth 150ms transitions,
 * and keyboard focus ring while preserving full native `<input type="checkbox">` semantics.
 */
export function Checkbox({ className = '', testId, ...props }: CheckboxProps) {
  return (
    <span className={`relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center align-middle ${className}`}>
      <input
        type="checkbox"
        data-testid={testId}
        {...props}
        className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border border-[#D4B483]/45 bg-[#141A17] text-[#0B0F0D] shadow-inner transition-all duration-150 peer-hover:border-[#D4B483]/85 peer-checked:border-[#D4B483] peer-checked:bg-[#D4B483] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D4B483]/60 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-[#0B0F0D] peer-disabled:cursor-not-allowed peer-disabled:opacity-45 [&>svg]:scale-75 [&>svg]:opacity-0 peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100"
      >
        <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 transition-all duration-150" fill="none">
          <path
            d="M3 7.4L5.7 10.1L11.2 4.2"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}
