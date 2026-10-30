import { WORKSPACE_LABEL } from '../hooks/useSession';
import { workspaceOfRole } from '../workspaces';
import type { Profile } from '../types';

export function ProfileSummary({ me }: { me: Profile }) {
  return (
    <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="rounded-xl bg-surface-container-low p-6 flex flex-col items-center text-center gap-3">
          <img src="/assets/stitch/avatar.svg" alt="" className="w-28 h-28 rounded-full border-2 border-primary/40" />
          <h2 className="font-headline-md text-headline-md text-on-surface">{me.full_name}</h2>
          <div className="flex flex-wrap justify-center gap-2"><span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase">{WORKSPACE_LABEL[workspaceOfRole(me.role)]}</span>{me.role === 'SELLER' && me.seller_approved === false && <span className="px-3 py-1 rounded-full bg-tertiary/15 text-tertiary font-label-sm text-label-sm uppercase">Chờ duyệt bán hàng</span>}</div>
        </div>
    </div>
  );
}
