import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { addressKeys, addressesQuery, deactivateAddress, makeDefaultAddress } from '../api';
import { AccountHeader } from '../components/AccountHeader';
import { AddressForm } from '../components/AddressForm';
import { PortalNav } from '../components/PortalNav';
import type { Address } from '../types';
import { ActionButton } from '../../../shared/ui/Actions';
import { QueryState } from '../../../shared/ui/Feedback';
import { DEFAULT_LABEL } from '../model';

export function AddressBookPage() {
  const { me } = useSession();
  const q = useQuery(addressesQuery());
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const active = (q.data ?? []).filter((a) => a.is_active);
  return <>
    <AccountHeader crumb="Sổ địa chỉ" title="Sổ địa chỉ nhận hàng" lead="Chọn một trong các địa chỉ này khi thanh toán. Đơn đã đặt giữ nguyên địa chỉ lúc đặt, kể cả khi bạn sửa hoặc xóa địa chỉ ở đây." />
    <PortalNav current="addresses" />
    <section className="rounded-xl bg-surface-container-low p-6 md:p-8 flex flex-col gap-5">
      <QueryState pending={q.isPending} error={q.error} empty={!active.length && editing === null} emptyText={<span className="flex flex-col items-center gap-3">Bạn chưa có địa chỉ nhận hàng.<button type="button" className="nx-btn" onClick={() => setEditing('new')}>Thêm địa chỉ đầu tiên</button></span>}>
        <ul className="flex flex-col gap-3" data-testid="address-list">
          {active.map((a) => <li key={a.id} className="rounded-lg bg-surface-container p-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2"><strong className="font-label-lg text-label-lg">{a.recipient_name}</strong><span className="text-on-surface-variant font-body-md text-body-md">• {a.recipient_phone}</span>{a.label !== DEFAULT_LABEL && <span className="nx-chip">{a.label}</span>}{a.is_default && <span className="nx-chip bg-primary/15 text-primary">Mặc định</span>}</div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{a.full_address}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className="nx-btn-ghost" onClick={() => setEditing(a)}>Sửa</button>
              {!a.is_default && <ActionButton className="nx-btn-ghost" refresh={[addressKeys.all]} work={() => makeDefaultAddress(a.id)} successText={null}>Đặt mặc định</ActionButton>}
              <ActionButton className="nx-btn-ghost" refresh={[addressKeys.all]} work={() => deactivateAddress(a.id)} confirm="Ẩn địa chỉ này? Đơn đã đặt không bị ảnh hưởng." successText={null}>Ẩn</ActionButton>
            </div>
          </li>)}
        </ul>
        {editing === null && <button type="button" className="nx-btn self-start" onClick={() => setEditing('new')}>Thêm địa chỉ</button>}
      </QueryState>
      {editing !== null && <div className="rounded-lg bg-surface-container p-4">
        <h2 className="font-headline-sm text-headline-sm mb-3">{editing === 'new' ? 'Địa chỉ mới' : 'Sửa địa chỉ'}</h2>
        <AddressForm key={editing === 'new' ? 'new' : editing.id} address={editing === 'new' ? undefined : editing} first={editing === 'new' && !active.length} defaultName={me?.full_name} defaultPhone={me?.phone} onDone={() => setEditing(null)} onCancel={() => setEditing(null)} />
      </div>}
    </section>
  </>;
}
