import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { CaseCard } from '../components/CaseCard';
import { sellerCasesQuery } from '../api';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function SellerCasesPage() {
  const { can } = useSession();
  const q = useQuery(sellerCasesQuery());
  const rows = [...(q.data ?? [])].sort((a, b) => Number(a.status === 'RESOLVED') - Number(b.status === 'RESOLVED'));
  return <>
    <SellerHeader crumb="Hồ sơ khiếu nại & hủy đơn" title="Khiếu nại, hủy đơn và trả hàng" />
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có hồ sơ nào liên quan đến đơn của bạn.">
      <ul className="flex flex-col gap-3" data-testid="seller-cases">{rows.map((c) => <div key={c.id} className="flex flex-col gap-1">
        <Link to={'seller/orders/' + c.order_id} className="font-label-md text-label-md text-primary hover:underline">Đơn #{c.order_number}</Link>
        <CaseCard c={c} viewer="seller" can={can} />
      </div>)}</ul>
    </QueryState>
  </>;
}
