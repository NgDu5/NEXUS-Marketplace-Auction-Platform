import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function Breadcrumb({ here }: { here: string }) {
  return <div className="flex flex-wrap items-center gap-2 font-label-md text-label-md text-on-surface-variant mb-4"><Icon name="home" className="text-[18px]" />/<Link to="orders" className="text-primary hover:underline">Cổng người mua</Link>/<span className="text-on-surface">{here}</span>
    <span className="ml-auto hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low font-label-sm text-label-sm text-primary"><Icon name="verified" className="text-[14px]" />Chứng từ giao dịch — không phải hóa đơn điện tử • Thanh toán VNPAY sandbox hoặc ví thử nghiệm</span></div>;
}
