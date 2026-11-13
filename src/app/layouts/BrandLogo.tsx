import { Link } from '../../shared/ui/Link';

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <Link to="" className={`flex items-center gap-2.5 shrink-0 group ${className}`} ariaLabel="NEXUS — Trang chủ">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#d4b589] to-[#9e7d52] p-0.5 shadow-md group-hover:scale-105 transition-transform">
        <div className="w-full h-full rounded-full bg-[#1e231b] flex items-center justify-center">
          <svg className="w-4 h-4 text-[#dbc39c]" viewBox="0 0 22 24" fill="currentColor">
            <path d="M11 1.3c-2.1 0-3.95 1.2-4.75 2.95C3.95 4.55 2.3 6.25 2.3 8.35c0 2.3 1.9 4.2 4.3 4.2h8.8c2.4 0 4.3-1.9 4.3-4.2 0-2.1-1.65-3.8-4-4.1C14.95 2.5 13.1 1.3 11 1.3Z" />
            <path d="M9.6 12.55h2.8v4.2c1.35.3 2.45 1.15 3.15 2.4-1.35.4-2.4.15-3.15-.4v4.15H9.6v-4.15c-.75.55-1.8.8-3.15.4.7-1.25 1.8-2.1 3.15-2.4v-4.2Z" />
          </svg>
        </div>
      </div>
      <div className="flex flex-col text-left">
        <span className="font-serif text-lg tracking-[0.12em] font-medium leading-none text-[#f4f5f1] group-hover:text-[#dbc39c] transition-colors">
          NEXUS
        </span>
        <span className="text-[9px] tracking-[0.24em] uppercase text-[#c3a47b] font-medium leading-tight">
          LIVING VAULT
        </span>
      </div>
    </Link>
  );
}
