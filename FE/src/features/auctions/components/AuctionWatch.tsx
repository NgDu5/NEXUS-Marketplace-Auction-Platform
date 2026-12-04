import { useQuery } from '@tanstack/react-query';
import { useAction } from '../../../shared/hooks/useAction';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { followAuction, unfollowAuction, watchKeys, watchQuery } from '../watch';

export function AuctionWatch({ id, canFollow, compact = false }: { id: string; canFollow: boolean; compact?: boolean }) {
  const status = useQuery(watchQuery(id, true));
  const action = useAction([watchKeys.all]);
  const state = status.data;
  if (!canFollow && !state?.following) return null;
  if (compact) {
    const following = state?.following ?? false;
    const remind = state?.remind ?? false;
    return (
      <div className="flex flex-col items-end gap-1 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!state || action.isPending}
            aria-pressed={following}
            aria-label={following ? 'Bỏ theo dõi phiên' : 'Theo dõi phiên'}
            title={following ? 'Bỏ theo dõi phiên' : 'Theo dõi phiên'}
            data-testid="watch-toggle"
            onClick={() => action.mutate(() => following ? unfollowAuction(id) : followAuction(id, false))}
            className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${
              following
                ? 'border-primary/60 bg-primary/15 text-primary hover:bg-primary/25'
                : 'border-white/15 bg-white/[0.04] text-on-surface-variant hover:border-primary/45 hover:text-on-surface'
            }`}
          >
            <Icon name={following ? 'bookmark_added' : 'bookmark_add'} className="text-[18px]" />
          </button>
          {canFollow && following && (
            <button
              type="button"
              disabled={action.isPending}
              aria-pressed={remind}
              aria-label={remind ? 'Tắt nhắc trước khi mở và kết thúc' : 'Nhắc trước khi mở và kết thúc'}
              title={remind ? 'Đang bật nhắc giờ mở & kết thúc' : 'Nhắc trước khi mở và kết thúc'}
              data-testid="watch-remind-toggle"
              onClick={() => action.mutate(() => followAuction(id, !remind))}
              className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${
                remind
                  ? 'border-tertiary/60 bg-tertiary/15 text-tertiary hover:bg-tertiary/25'
                  : 'border-white/15 bg-white/[0.04] text-outline hover:border-white/30 hover:text-on-surface'
              }`}
            >
              <Icon name={remind ? 'notifications_active' : 'notifications_off'} className="text-[18px]" />
            </button>
          )}
        </div>
        {(action.error || status.error) && <ErrorMessage error={action.error ?? status.error} />}
      </div>
    );
  }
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
