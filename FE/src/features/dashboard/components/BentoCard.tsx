import type { ReactNode } from 'react';
import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { TruncatedText } from '../../../shared/ui/TruncatedText';

const INTERACTIVE_SELECTOR = 'a, button, input, select, textarea, [role="tab"]';

/**
 * Dark Glassmorphism Bento Card with cursor-following Champagne Gold spotlight border glow.
 * Supports whole-card navigation via `to` while letting nested links, buttons, and tabs
 * operate independently via `e.stopPropagation()` and a defensive target check.
 */
export function BentoCard({
  children,
  className = '',
  ariaLabel,
  testId,
  to,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  testId?: string;
  /** Optional hash-router destination activated when clicking anywhere on the card surface. */
  to?: string;
}) {
  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--mx', '-320px');
    e.currentTarget.style.setProperty('--my', '-320px');
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!to) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest(INTERACTIVE_SELECTOR)) return;
    go(to);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!to || e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      go(to);
    }
  };

  const clickableClasses = to
    ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#D4B483]/48 hover:shadow-[0_28px_64px_rgba(4,8,6,0.68),0_0_24px_rgba(212,180,131,0.12),inset_0_1px_0_rgba(255,248,232,0.1)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B483]/60'
    : 'hover:border-[#D4B483]/35';

  return (
    <section
      aria-label={ariaLabel}
      data-testid={testId}
      role={to ? 'link' : undefined}
      tabIndex={to ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`nx-bento-card group relative rounded-[22px] border border-[#D4B483]/18 bg-[#141A17]/88 backdrop-blur-xl shadow-[0_22px_54px_rgba(4,8,6,0.52),inset_0_1px_0_rgba(255,248,232,0.06)] transition-[transform,border-color,box-shadow] duration-300 ${clickableClasses} ${className}`}
    >
      {/* Clipped spotlight & border rim layer so outer card retains focus rings cleanly */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
        <div className="nx-bento-spotlight absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="nx-bento-border-glow absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="relative z-10 flex h-full min-w-0 flex-col">{children}</div>
    </section>
  );
}

/** Card eyebrow label with single-line truncation and subtle hover navigation affordance. */
export function BentoEyebrow({ label, showArrow = true }: { label: string; showArrow?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <TruncatedText
        as="p"
        text={label}
        className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4B483]/85"
      />
      {showArrow && (
        <Icon
          name="north_east"
          className="shrink-0 text-[12px] text-[#D4B483]/45 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#EFE0C3]"
        />
      )}
    </div>
  );
}

/** Nested clickable metric tile that stops event bubbling so it never collides with parent BentoCard navigation. */
export function BentoStatTile({
  to,
  label,
  value,
  tone = 'neutral',
}: {
  to: string;
  label: string;
  value: number;
  tone?: 'gold' | 'emerald' | 'coral' | 'neutral';
}) {
  const boxCls =
    tone === 'gold'
      ? 'border-[#D4B483]/18 hover:border-[#D4B483]/45 hover:bg-[#D4B483]/10'
      : tone === 'emerald'
        ? 'border-white/10 hover:border-[#7DA88F]/45 hover:bg-[#7DA88F]/10'
        : tone === 'coral'
          ? 'border-white/10 hover:border-red-400/45 hover:bg-red-500/10'
          : 'border-white/10 hover:border-[#D4B483]/45 hover:bg-white/[0.06]';

  const valCls =
    tone === 'gold'
      ? 'text-[#D4B483]'
      : tone === 'emerald'
        ? 'text-[#7DA88F]'
        : tone === 'coral'
          ? 'text-[#F7BDB2]'
          : 'text-[#F4F5F1]';

  return (
    <Link
      to={to}
      onClick={(e) => e.stopPropagation()}
      className={`min-w-0 rounded-xl border bg-[#0B0F0D]/50 p-3 transition-colors ${boxCls}`}
    >
      <TruncatedText as="p" text={label} className="text-[10px] text-white/50" />
      <p className={`mt-1 font-serif text-[22px] leading-snug tabular-nums ${valCls}`}>{value}</p>
    </Link>
  );
}
