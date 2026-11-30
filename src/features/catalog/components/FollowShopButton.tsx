import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';
import type { ShopFollows } from '../hooks/useFollowedShops';
import type { Shop } from '../types';

export function FollowShopButton({ shop, follows }: { shop: Shop; follows: ShopFollows }) {
  if (follows.signed && (!follows.available || follows.me?.id === shop.id)) return null;
  const following = follows.list.data?.some((item) => item.id === shop.id) ?? false;
  const busy = follows.toggle.isPending;
  const waitingForList = follows.available && !follows.list.isSuccess;
  return <button
    type="button"
    className="nx-btn-secondary gap-2 w-fit"
    aria-label={(following ? 'Bỏ theo dõi cửa hàng ' : 'Theo dõi cửa hàng ') + shop.name}
    disabled={follows.pending || waitingForList || busy}
    onClick={() => {
      if (!follows.signed) { go('login?next=' + encodeURIComponent('shops/' + shop.id)); return; }
      follows.toggle.mutate({ id: shop.id, following });
    }}
  >
    <Icon name={following ? 'bookmark_added' : 'bookmark_add'} className="text-[18px]" />
    {following ? 'Bỏ theo dõi cửa hàng' : 'Theo dõi cửa hàng'}
  </button>;
}
