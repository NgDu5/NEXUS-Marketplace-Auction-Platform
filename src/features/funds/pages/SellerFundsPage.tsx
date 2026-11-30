import { useQuery } from '@tanstack/react-query';
import { fundsQuery } from '../api';
import { BalancesGrid } from '../components/BalancesGrid';
import { FundsLedger } from '../components/FundsLedger';
import { WithdrawPanel } from '../components/WithdrawPanel';
import { WithdrawalList } from '../components/WithdrawalList';
import { useSession } from '../../identity/hooks/useSession';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function SellerFundsPage() {
  const { can } = useSession();
  const q = useQuery(fundsQuery(can('PAYABLE.VIEW')));
  const o = q.data;
  return <>
    <SellerHeader crumb="Tiền của người bán" title="Số dư & rút tiền" lead="Tiền hàng sau phí sàn chuyển sang khả dụng khi đơn hoàn tất, hết thời gian giữ và đủ điều kiện giải ngân." actions={<Link to="seller/reports" className="nx-btn-secondary h-10">Báo cáo bán hàng</Link>} />
    <QueryState pending={q.isPending} error={q.error}>{o && <div className="flex flex-col gap-6">
      <BalancesGrid funds={o.funds} />
      {(o.funds.pending !== '0' || o.funds.held !== '0') && <Link to="seller/payables" className="self-start text-primary underline underline-offset-4">Xem khoản phải trả theo đơn</Link>}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {can('WITHDRAWAL.CREATE') ? <WithdrawPanel funds={o.funds} /> : <p className="rounded-xl bg-surface-container-low p-6 font-body-md text-body-md text-on-surface-variant">Chỉ người bán đã được duyệt mới rút tiền được.</p>}
        <WithdrawalList />
      </div>
      <FundsLedger rows={o.ledger} />
    </div>}</QueryState>
  </>;
}
