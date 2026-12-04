import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function Breadcrumb({ here }: { here: string }) {
  return <div className="flex flex-wrap items-center gap-2 font-label-md text-label-md text-on-surface-variant mb-4"><Icon name="home" className="text-[18px]" />/<Link to="orders" className="text-primary hover:underline">Cổng người mua</Link>/<span className="text-on-surface">{here}</span>
    </div>;
}
