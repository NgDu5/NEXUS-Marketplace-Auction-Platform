import { useState } from 'react';
import { buyPackage, payPackageWithVnpay, programEffects } from '../api';
import type { Offer } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** How a seller pays for a package: from the available balance when it covers the price, otherwise straight through VNPAY. */
export function PackageActions({ offer, current, available }: { offer: Offer; current: boolean; available: string | undefined }) {
  const price = big(offer.price);
  const short = available !== undefined && big(available) < price;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const verb = current ? 'Gia hạn' : 'Mua';
  const gateway = async () => {
    setBusy(true); setError(null);
    try {
      const checkout = await payPackageWithVnpay(offer.code);
      window.location.assign(checkout.payment_url);
    } catch (e) { setError(e as Error); setBusy(false); }
  };
  return <div className="flex flex-col gap-2">
    {short && <Notice tone="warn" title="Số dư khả dụng chưa đủ">Bạn đang có {vnd(available!)}, còn thiếu {vnd((price - big(available!)).toString())}. Hãy thanh toán thẳng qua VNPAY, hoặc xem số dư người bán.</Notice>}
    <div className="flex flex-wrap items-center gap-2">
      {!short && <ActionButton icon="workspace_premium" refresh={programEffects} successText="Đã mua gói." confirm={`Mua gói ${offer.name} với ${vnd(offer.price)} từ số dư khả dụng?`} work={() => buyPackage(offer.code)}>{verb} gói {offer.name}</ActionButton>}
      <button type="button" className={short ? 'nx-btn' : 'nx-btn-secondary'} disabled={busy} onClick={() => void gateway()} aria-label={`Thanh toán gói ${offer.name} qua VNPAY`}><Icon name="credit_card" className="text-[18px]" />{busy ? 'Đang chuyển tới VNPAY…' : short ? `${verb} gói ${offer.name} qua VNPAY` : 'Trả qua VNPAY'}</button>
      {short && <Link to="seller/funds" className="nx-btn-secondary">Xem ví người bán</Link>}
    </div>
    <ErrorMessage error={error} />
  </div>;
}
