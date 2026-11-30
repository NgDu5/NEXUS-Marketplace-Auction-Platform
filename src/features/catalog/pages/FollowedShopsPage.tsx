import { FollowShopButton } from '../components/FollowShopButton';
import { useFollowedShops } from '../hooks/useFollowedShops';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

export function FollowedShopsPage() {
  const follows = useFollowedShops();
  const items = follows.list.data ?? [];
  return <div className="flex flex-col gap-5">
    <OpsHeader title="Cửa hàng đã theo dõi" />
    <ErrorMessage error={follows.toggle.error} />
    <QueryState pending={follows.list.isPending} error={follows.list.error} empty={!items.length} emptyText={
      <div className="space-y-2">
        <p>Bạn chưa theo dõi cửa hàng nào.</p>
        <Link to="catalog" className="text-primary hover:underline">Khám phá danh mục sản phẩm</Link>
      </div>
    }>
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((shop) => <li key={shop.id} className="flex flex-col items-start gap-3 rounded-xl bg-surface-container-low p-4 sm:p-5">
          <div className="flex items-start gap-3 min-w-0 w-full">
            <Icon name="storefront" className="shrink-0 text-primary text-[24px]" />
            <div className="min-w-0">
              <Link to={'shops/' + shop.id} className="font-headline-sm text-headline-sm break-words hover:text-primary hover:underline">{shop.name}</Link>
              <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{shop.product_count} sản phẩm đang bán</p>
            </div>
          </div>
          <FollowShopButton shop={shop} follows={follows} />
        </li>)}
      </ul>
    </QueryState>
  </div>;
}
