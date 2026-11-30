import { useSession } from '../../identity/hooks/useSession';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** "Message the shop", for buyers (a guest signs in first). Not shown to the shop itself or to staff. */
export function MessageShopLink({ sellerId, className = 'nx-btn-secondary h-10 w-fit px-4' }: { sellerId: string; className?: string }) {
  const { me, can } = useSession();
  if (me && (!can('CASE.OPEN') || me.id === sellerId)) return null;
  const to = `messages/new?kind=SHOP&seller=${sellerId}`;
  return <Link to={me ? to : 'login?next=' + encodeURIComponent(to)} className={className}><Icon name="chat" className="text-[18px]" />Nhắn cửa hàng</Link>;
}
