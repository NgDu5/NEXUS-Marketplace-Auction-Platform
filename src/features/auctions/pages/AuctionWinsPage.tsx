import { useQuery } from '@tanstack/react-query';
import { ordersQuery } from '../../orders/api';
import { WinCard } from '../components/WinCard';
import { useSession } from '../../identity/hooks/useSession';
import { reputationQuery } from '../../reputation/api';
import { ScoreCard } from '../../reputation/components/ScoreCard';
import { SuspensionNotice } from '../../reputation/components/SuspensionNotice';
import { activeSuspension, RULE_TEXT } from '../../reputation/model';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function AuctionWinsPage() {
  const orders = useQuery(ordersQuery('buy', 15000));
  const { can } = useSession();
  const reputation = useQuery(reputationQuery(can('REPUTATION.VIEW')));
  const block = activeSuspension(reputation.data);
  const wins = (orders.data ?? []).filter((o) => o.source === 'AUCTION');
  return <>
    <section className="relative w-full overflow-hidden rounded-2xl bg-surface-container-lowest p-6 md:p-8 shadow-2xl mb-6"><div className="absolute -top-24 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" /><div className="relative"><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl mt-2">Bàn thanh toán phiên trúng đấu giá</h1><p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">Hạn thanh toán tính từ lúc có kết quả. {RULE_TEXT}</p></div></section>
    {block && reputation.data && <div className="mb-6"><SuspensionNotice s={block} serverTime={reputation.data.server_time} compact /></div>}
    {reputation.data && <div className="mb-6"><ScoreCard r={reputation.data} /></div>}
    <QueryState pending={orders.isPending} error={orders.error} empty={!wins.length} emptyText={<span className="flex flex-col items-center gap-3">Bạn chưa thắng phiên nào.<Link to="auctions" className="nx-btn h-10">Khám phá phiên đấu giá</Link></span>}>
      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-6">{wins.map((o) => <WinCard key={o.id} o={o} />)}</ul>
    </QueryState>
  </>;
}
