import { useQuery } from '@tanstack/react-query';
import { useAction } from '../../../shared/hooks/useAction';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { followAuction, unfollowAuction, watchKeys, watchQuery } from '../watch';

export function AuctionWatch({ id, canFollow }: { id: string; canFollow: boolean }) {
  const status = useQuery(watchQuery(id, true));
  const action = useAction([watchKeys.all]);
  const state = status.data;
  if (!canFollow && !state?.following) return null;
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-surface-container-low p-4">
    <button type="button" className="nx-btn-secondary min-h-11" disabled={!state || action.isPending}
      aria-pressed={state?.following ?? false}
      onClick={() => action.mutate(() => state?.following ? unfollowAuction(id) : followAuction(id, false))}>
      <Icon name={state?.following ? 'bookmark_added' : 'bookmark_add'} />
      {state?.following ? 'Bỏ theo dõi phiên' : 'Theo dõi phiên'}
    </button>
    {canFollow && state?.following && <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
      <Checkbox checked={state.remind} disabled={action.isPending}
        onChange={(event) => {
          const remind = event.currentTarget.checked;
          action.mutate(() => followAuction(id, remind));
        }} />
      Nhắc trước khi mở và kết thúc
    </label>}
    <div className="basis-full"><ErrorMessage error={action.error ?? status.error} /></div>
  </div>;
}
