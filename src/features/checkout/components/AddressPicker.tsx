import { useState } from 'react';
import type { Address } from '../../identity/types';
import { AddressForm } from '../../identity/components/AddressForm';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { QueryState } from '../../../shared/ui/Feedback';
import { DEFAULT_LABEL } from '../../identity/model';
import type { Quote } from '../types';

export function AddressPicker({ addresses, pending, error, addressId, setAddressId, validQuote, quote, defaultName, defaultPhone }: {
  addresses: readonly Address[]; pending: boolean; error: Error | null; addressId: string; setAddressId: (id: string) => void; validQuote: Quote | null; quote: Quote | null; defaultName?: string; defaultPhone?: string;
}) {
  const [adding, setAdding] = useState(false);
  return <section className="rounded-xl bg-surface-container-low p-6" data-testid="address-picker">
    <div className="flex items-center justify-between gap-3 mb-4"><h2 className="font-headline-md text-headline-md flex items-center gap-2"><Icon name="location_on" className="text-primary" />Địa chỉ nhận hàng</h2>
      <Link to="addresses" className="nx-btn-ghost"><Icon name="edit" className="text-[16px]" />Quản lý sổ địa chỉ</Link></div>
    <QueryState pending={pending} error={error} empty={!addresses.length && !adding} emptyText={<span className="flex flex-col items-center gap-3">Bạn chưa có địa chỉ nhận hàng.<button type="button" className="nx-btn" onClick={() => setAdding(true)}>Thêm địa chỉ</button></span>}>
      <ul className="flex flex-col gap-2">
        {addresses.map((a) => <li key={a.id}><label className={`flex gap-3 rounded-lg p-4 cursor-pointer ${a.id === addressId ? 'bg-primary/10 ring-1 ring-primary' : 'bg-surface-container'}`}>
          <input type="radio" name="address" className="mt-1" checked={a.id === addressId} onChange={() => setAddressId(a.id)} />
          <span className="flex flex-col gap-1"><span className="font-label-lg text-label-lg">{a.recipient_name} <span className="text-on-surface-variant font-body-md text-body-md">• {a.recipient_phone}</span>{a.label !== DEFAULT_LABEL && <span className="nx-chip ml-2">{a.label}</span>}{a.is_default && <span className="nx-chip bg-primary/15 text-primary ml-1">Mặc định</span>}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{a.full_address}</span></span>
        </label></li>)}
      </ul>
      {!adding && addresses.length > 0 && <button type="button" className="nx-btn-ghost mt-3" onClick={() => setAdding(true)}>+ Thêm địa chỉ khác</button>}
    </QueryState>
    {adding && <div className="mt-4 rounded-lg bg-surface-container p-4"><AddressForm first={!addresses.length} defaultName={defaultName} defaultPhone={defaultPhone} onDone={(a) => { setAddressId(a.id); setAdding(false); }} onCancel={() => setAdding(false)} /></div>}
    {validQuote === null && quote && <p className="mt-3 font-body-sm text-body-sm text-primary">Thông tin đã đổi — cần lấy báo giá mới.</p>}
  </section>;
}
