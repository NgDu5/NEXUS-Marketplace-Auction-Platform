import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryKeys, pickupQuery, savePickup } from '../api';
import { PickupCard } from '../components/PickupCard';
import { PickupForm } from '../components/PickupForm';
import type { PickupAddress } from '../types';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function PickupPage() {
  const addresses = useQuery(pickupQuery());
  const [edit, setEdit] = useState<PickupAddress | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const client = useQueryClient();
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(null);
    const b = Object.fromEntries(new FormData(e.currentTarget)) as { label: string; contactName: string; contactPhone: string; provinceCode: string; wardCode: string; streetLine: string };
    try { await savePickup(edit ? { ...b, active: edit.is_active } : b, edit?.id); setEdit(null); setFormKey(formKey + 1); await client.invalidateQueries({ queryKey: inventoryKeys.pickup }); }
    catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  const list = addresses.data ?? [];
  const startEdit = (a: PickupAddress | null) => { setEdit(a); setFormKey(formKey + 1); };
  return <>
    <SellerHeader crumb="Địa điểm lấy hàng" title="Sổ địa điểm lấy hàng" actions={<button type="button" className="nx-btn" onClick={() => { startEdit(null); document.getElementById('pickup-form')?.scrollIntoView({ block: 'center' }); setTimeout(() => document.getElementById('pickup-form')?.querySelector('input')?.focus(), 0); }}><Icon name="add_location_alt" className="text-[18px]" />Thêm địa điểm mới</button>} />
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <section className="xl:col-span-7 flex flex-col gap-4"><QueryState pending={addresses.isPending} error={addresses.error} empty={!list.length} emptyText="Chưa có địa điểm. Tạo địa điểm đầu tiên — nó sẽ là mặc định.">
        {list.map((a) => <PickupCard key={a.id} a={a} onEdit={startEdit} />)}
      </QueryState></section>
      <aside className="xl:col-span-5 flex flex-col gap-6">
        <PickupForm edit={edit} formKey={formKey} busy={busy} error={error} onSubmit={(e) => void save(e)} onCancel={() => startEdit(null)} />
      </aside>
    </div>
  </>;
}
