import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import type { OrderDetail } from '../../orders/types';
import { walletKeys, walletQuery } from '../../wallet/api';
import { startPayment, type PayMethod } from '../api';
import { big, vnd } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';
import { ActionButton } from '../../../shared/ui/Actions';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function PaymentMethodChooser({ order }: { order: OrderDetail }) {
  const { can } = useSession();
  const wallet = useQuery(walletQuery(can('WALLET.PAY')));
  const total = big(order.total_amount);
  const balance = big(wallet.data?.balance);
  const enough = can('WALLET.PAY') && !!wallet.data && balance >= total;
  // A server without VNPAY credentials only runs the test simulator, which this screen cannot confirm: offering it would leave the order stuck.
  const noGateway = wallet.data?.provider_mode === 'SIMULATED';
  const [picked, setPicked] = useState<PayMethod | null>(null);
  const method: PayMethod = picked ?? (enough ? 'WALLET' : 'VNPAY');
  const [redirecting, setRedirecting] = useState(false);
  const option = 'flex items-start gap-3 rounded-lg border p-4 cursor-pointer';
  return <fieldset className="flex flex-col gap-3" data-testid="payment-methods"><legend className="font-label-lg text-label-lg text-on-surface mb-1">Chọn phương thức thanh toán (một phương thức cho mỗi đơn)</legend>
    {can('WALLET.PAY') && <label className={`${option} ${method === 'WALLET' ? 'border-primary bg-primary/10' : 'border-outline-variant'} ${!enough ? 'opacity-80' : ''}`}>
      <input type="radio" name="method" className="mt-1" checked={method === 'WALLET'} disabled={!enough} onChange={() => setPicked('WALLET')} />
      <span className="flex flex-col gap-0.5"><span className="font-label-lg text-label-lg flex items-center gap-2"><Icon name="account_balance_wallet" className="text-[20px] text-primary" />Ví NEXUS</span>
        {wallet.isPending ? <span className="font-body-sm text-body-sm text-on-surface-variant">Đang tải số dư…</span> : wallet.error ? <span className="font-body-sm text-body-sm text-error">Không tải được số dư ví.</span>
          : <span className="font-body-sm text-body-sm text-on-surface-variant" data-testid="wallet-option-note">Số dư {vnd(balance)}. {enough ? 'Đủ để thanh toán, trừ ngay khi bạn xác nhận.' : <>Chưa đủ: còn thiếu <strong className="text-error">{vnd(total - balance)}</strong>. <Link to="wallet" className="text-primary hover:underline">Nạp thêm vào ví</Link></>}</span>}</span></label>}
    <label className={`${option} ${method === 'VNPAY' && !noGateway ? 'border-primary bg-primary/10' : 'border-outline-variant'} ${noGateway ? 'opacity-80 cursor-not-allowed' : ''}`}>
      <input type="radio" name="method" className="mt-1" checked={method === 'VNPAY' && !noGateway} disabled={noGateway} onChange={() => setPicked('VNPAY')} />
      <span className="flex flex-col gap-0.5"><span className="font-label-lg text-label-lg flex items-center gap-2"><Icon name="credit_card" className="text-[20px] text-primary" />VNPAY</span>
        <span className="font-body-sm text-body-sm text-on-surface-variant" data-testid="vnpay-option-note">{noGateway ? 'Máy chủ này chưa cài đặt VNPAY nên không thanh toán trực tuyến được. Người cài đặt cần thêm tệp vnpay.env rồi chạy lại.' : 'Chuyển sang cổng VNPAY để thanh toán. Kết quả được hệ thống xác minh trực tiếp với VNPAY.'}</span></span></label>
    {noGateway && method === 'VNPAY'
      ? <button type="button" className="nx-btn h-12" disabled>Chưa có phương thức thanh toán dùng được</button>
      : <ActionButton refresh={[...orderEffects(order.id), walletKeys.wallet]} className="nx-btn h-12" icon={method === 'WALLET' ? 'account_balance_wallet' : 'payments'} successText={null}
          work={async () => { const started = await startPayment(order, method); if (started.payment_url) { setRedirecting(true); window.location.assign(started.payment_url); return; } go('orders/' + order.id + (method === 'WALLET' ? '' : '/pay')); }}>{method === 'WALLET' ? `Thanh toán ${vnd(total)} bằng ví` : order.payments.length ? 'Tạo lần thanh toán VNPAY mới' : 'Thanh toán qua VNPAY'}</ActionButton>}
    {redirecting && <p role="status" className="font-body-sm text-body-sm text-on-surface-variant">Đang chuyển tới cổng thanh toán…</p>}
  </fieldset>;
}
