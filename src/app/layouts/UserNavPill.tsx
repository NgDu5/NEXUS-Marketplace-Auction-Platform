import { Link } from '../../shared/ui/Link';
import { TruncatedText } from '../../shared/ui/TruncatedText';

/**
 * Compact horizontal user chip shared across public and workspace navbars.
 * Displays a circular 32px avatar (user image if present in DB, otherwise the
 * Living Vault default avatar) beside a single-line truncated display name with
 * a floating dark-glass tooltip when truncated.
 */
export function UserNavPill({
  to,
  name,
  avatarUrl,
  ariaLabel,
  className = '',
}: {
  to: string;
  name: string;
  avatarUrl?: string | null;
  ariaLabel?: string;
  className?: string;
}) {
  const displayName = name.trim() || 'Tài khoản';

  return (
    <Link
      to={to}
      ariaLabel={ariaLabel ?? displayName}
      testId="navbar-user-chip"
      className={`group/user inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[#D4B483]/22 bg-white/[0.04] py-1 pl-1 pr-3 transition-colors hover:border-[#D4B483]/50 hover:bg-white/[0.09] ${className}`}
    >
      <img
        src={avatarUrl || '/assets/stitch/avatar.svg'}
        alt=""
        className="h-8 w-8 shrink-0 rounded-full border border-[#D4B483]/35 object-cover"
      />
      <span className="hidden min-w-0 max-w-[120px] sm:block sm:max-w-[140px]">
        <TruncatedText
          text={displayName}
          className="text-xs font-medium text-[#F4F5F1] transition-colors group-hover/user:text-[#EFE0C3]"
        />
      </span>
    </Link>
  );
}
