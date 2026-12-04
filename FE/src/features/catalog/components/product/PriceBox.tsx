import { useQuery } from '@tanstack/react-query';
import { requestQuote } from '../../../checkout/api';
import { addressesQuery } from '../../../identity/api';
import { vnd } from '../../../../shared/lib/format';
import { Icon } from '../../../../shared/ui/Icon';

/**
 * The price of the chosen quantity. For a buyer with a default address the delivery fee is the carrier's real quote for that address (the same call checkout
 * makes); otherwise no figure is guessed and the page says when it will be known.
 */
export function PriceBox({ productId, qty, subtotal, askCarrier }: { productId: string; qty: number; subtotal: bigint; askCarrier: boolean }) {
  const addresses = useQuery({ ...addressesQuery(), enabled: askCarrier });
  const address = addresses.data?.find((a) => a.is_default && a.is_active);
  const quote = useQuery({
    queryKey: ['shipping-estimate', productId, qty, address?.id],
    queryFn: () => requestQuote({ items: [{ productId, quantity: qty }], addressId: address!.id }),
    enabled: askCarrier && !!address,
    staleTime: 5 * 60_000,
    refetchOnMount: false,
    retry: false,
  });
  const fee = askCarrier && quote.data ? BigInt(quote.data.shippingFee) : null;
  const note = fee !== null
    ? `Giao đến ${address?.ward_name ?? 'địa chỉ mặc định'}`
    : askCarrier && address && quote.isError
      ? 'Chưa báo được phí cho địa chỉ mặc định; kiểm tra lại ở bước đặt hàng'
      : 'Tính theo địa chỉ nhận ở bước đặt hàng';
  return (
    <div className="rounded-lg bg-surface-container-lowest p-4 flex flex-col gap-3 border border-outline-variant/30" data-testid="price-box">
      <div className="flex justify-between font-body-md text-body-md"><span className="text-on-surface-variant">Giá niêm yết × {qty}</span><span className="text-on-surface tabular-nums">{vnd(subtotal)}</span></div>
      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 font-body-md text-body-md border-t border-outline-variant/30 pt-3">
        <span className="text-on-surface-variant flex items-center gap-1.5"><Icon name="local_shipping" className="text-[16px]" />Phí vận chuyển</span>
        <span className="text-on-surface tabular-nums">{fee !== null ? vnd(fee) : 'Chưa gồm'}</span>
        <span className="w-full font-label-sm text-label-sm text-outline">{note}</span>
      </div>
      <div className="rounded-lg bg-surface-container p-3 flex flex-wrap gap-2 items-center justify-between">
        <p className="font-label-md text-label-md text-on-surface">{fee !== null ? 'Tổng dự kiến' : 'Tiền hàng'}</p>
        <span className="font-headline-md text-headline-md text-primary tabular-nums whitespace-nowrap">{vnd(fee !== null ? subtotal + fee : subtotal)}</span>
      </div>
    </div>
  );
}
