import { inventoryKeys, makeDefaultPickup, setPickupActive } from '../api';
import type { PickupAddress } from '../types';
import { ActionButton } from '../../../shared/ui/Actions';
import { Icon } from '../../../shared/ui/Icon';

export function PickupCard({ a, onEdit }: { a: PickupAddress; onEdit: (a: PickupAddress) => void }) {
  return (
    <article key={a.id} className={`rounded-xl p-5 flex flex-col gap-3 ${a.is_default ? 'bg-surface-container border border-primary/40' : 'bg-surface-container-low'} ${a.is_active ? '' : 'opacity-60'}`} data-address={a.label}>
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="storefront" className="text-primary" />{a.label}</h3><div className="flex gap-2">{a.is_default === true && <span className="nx-chip bg-primary/15 text-primary">Mặc định</span>}{a.is_active !== true && <span className="nx-chip bg-surface-container-highest text-outline">Ngừng dùng</span>}</div></div>
          <p className="font-label-md text-label-md text-on-surface">{a.contact_name} • {a.contact_phone}</p><p className="font-body-md text-body-md text-on-surface-variant">{a.address_line}</p>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant/30"><button type="button" className="nx-btn-ghost" onClick={() => onEdit(a)}><Icon name="edit" className="text-[16px]" />Sửa</button>
            {!a.is_default && a.is_active === true && <ActionButton refresh={[inventoryKeys.pickup]} className="nx-btn-ghost" successText={null} work={() => makeDefaultPickup(a.id)}>Đặt làm mặc định</ActionButton>}
            {!a.is_default && <ActionButton refresh={[inventoryKeys.pickup]} className="nx-btn-ghost" successText={null} confirm={a.is_active ? 'Ngừng dùng địa điểm này cho đơn/phiên mới?' : undefined} work={() => setPickupActive(a, a.is_active !== true)}>{a.is_active ? 'Ngừng dùng' : 'Dùng lại'}</ActionButton>}</div></article>
  );
}
