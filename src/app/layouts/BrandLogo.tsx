import { Link } from '../../shared/ui/Link';

export function BrandLogo({ className = 'h-8 md:h-10' }: { className?: string }) {
  return <Link to="" className="flex items-center shrink-0" ariaLabel="NEXUS Midnight Auction — trang chủ">
    <img className={`${className} w-auto object-contain`} src="/assets/stitch/nexus-logo.png" alt="" width="351" height="68" />
  </Link>;
}
