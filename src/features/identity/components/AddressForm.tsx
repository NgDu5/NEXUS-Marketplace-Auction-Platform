import { useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addressKeys, provincesQuery, saveAddress, wardsQuery } from '../api';
import type { Address } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { nameProblem, phoneProblem, streetProblem } from '../addressRules';
import { useFieldProblems } from '../hooks/useFieldProblems';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'vi');
const bare = (name: string) => name.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu)\s+/u, '');
const sortByBareName = (a: { name: string }, b: { name: string }) => bare(a.name).localeCompare(bare(b.name), 'vi') || byName(a, b);

export function AddressForm({ address, defaultName = '', defaultPhone = '', first = false, onDone, onCancel }: {
  address?: Address; defaultName?: string; defaultPhone?: string; first?: boolean; onDone?: (saved: Address) => void; onCancel?: () => void;
}) {
  const [province, setProvince] = useState(address?.province_code ?? '');
  const [ward, setWard] = useState(address?.ward_code ?? '');
  const provinces = useQuery(provincesQuery());
  const wards = useQuery(wardsQuery(province));
  const action = useAction([addressKeys.all]);
  const checks = useFieldProblems({ recipientName: nameProblem, recipientPhone: phoneProblem, streetLine: streetProblem });
  const provinceList = useMemo(() => [...(provinces.data ?? [])].sort(sortByBareName), [provinces.data]);
  const wardList = useMemo(() => {
    const list = [...(wards.data ?? [])].sort(sortByBareName);
    // an address saved before the official ward list stays editable: its ward is shown even though it is no longer offered for new addresses
    return address && address.province_code === province && address.ward_code && !list.some((w) => w.code === address.ward_code) ? [{ code: address.ward_code, name: address.ward_name }, ...list] : list;
  }, [wards.data, address, province]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!checks.checkAll(e.currentTarget)) return;
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    action.mutate(async () => {
      const saved = await saveAddress(address?.id ?? null, {
        recipientName: text('recipientName'), recipientPhone: text('recipientPhone'), provinceCode: province, wardCode: ward, streetLine: text('streetLine'),
        makeDefault: first || f.get('makeDefault') === 'on',
      });
      onDone?.(saved);
      return saved;
    });
  };
  return <form className="flex flex-col gap-5" onSubmit={submit} data-testid="address-form">
    <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
      <legend className="font-label-lg text-label-lg text-on-surface mb-3">Người nhận</legend>
      <label className="nx-label">Họ và tên<input className="nx-input" name="recipientName" defaultValue={address?.recipient_name ?? defaultName} required minLength={2} maxLength={150} autoComplete="name" placeholder="Nguyễn Văn A" {...checks.field('recipientName')} />{checks.message('recipientName')}</label>
      <label className="nx-label">Số điện thoại<input className="nx-input" name="recipientPhone" defaultValue={address?.recipient_phone ?? defaultPhone} required inputMode="tel" maxLength={10} autoComplete="tel" placeholder="0901234567" {...checks.field('recipientPhone')} />{checks.message('recipientPhone')}</label>
    </fieldset>
    <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
      <legend className="font-label-lg text-label-lg text-on-surface mb-3">Địa chỉ nhận hàng</legend>
      <label className="nx-label">Tỉnh / thành phố
        <select className="nx-input" name="province" value={province} onChange={(e) => { setProvince(e.target.value); setWard(''); }} required disabled={provinces.isPending}>
          <option value="">{provinces.isPending ? 'Đang tải…' : 'Chọn tỉnh / thành phố'}</option>
          {provinceList.map((p) => <option key={p.code} value={p.code} disabled={!p.supported}>{p.name}{p.supported ? '' : ' (chưa hỗ trợ giao)'}</option>)}
        </select></label>
      <label className="nx-label">Phường / xã
        <select className="nx-input" name="ward" value={ward} onChange={(e) => setWard(e.target.value)} required disabled={!province || wards.isPending}>
          <option value="">{!province ? 'Chọn tỉnh / thành phố trước' : wards.isPending ? 'Đang tải…' : 'Chọn phường / xã'}</option>
          {wardList.map((w) => <option key={w.code} value={w.code}>{w.name}</option>)}
        </select></label>
      <label className="nx-label sm:col-span-2">Số nhà, tên đường<input className="nx-input" name="streetLine" defaultValue={address?.street_line ?? ''} required maxLength={200} autoComplete="address-line1" placeholder="12 Nguyễn Huệ" {...checks.field('streetLine')} />{checks.message('streetLine')}</label>
    </fieldset>
    {!first && <label className="flex cursor-pointer items-center gap-2.5 font-body-sm text-body-sm"><Checkbox name="makeDefault" defaultChecked={address?.is_default ?? false} />Đặt làm địa chỉ mặc định</label>}
    <div className="flex flex-col gap-2">
      <ErrorMessage error={action.error} />
      {(provinces.error || wards.error) && <ErrorMessage error={(provinces.error ?? wards.error) as Error} />}
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
        {onCancel && <button type="button" className="nx-btn-ghost" onClick={onCancel}>Hủy</button>}
        <button type="submit" className="nx-btn" disabled={action.isPending || !province || !ward}>{action.isPending ? 'Đang kiểm tra địa chỉ…' : address ? 'Lưu địa chỉ' : 'Thêm địa chỉ'}</button>
      </div>
    </div>
  </form>;
}
