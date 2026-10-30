import { isOpen } from '../model';
import type { AuctionDetail } from '../types';
import { shortTime } from '../../../shared/lib/format';

export function ExtensionHistory({ a }: { a: AuctionDetail }) {
  return <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" aria-label="Gia hạn chống bắn tỉa giờ chót">
    <h2 className="font-headline-sm text-headline-sm">Gia hạn giờ chót</h2>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Đặt giá hợp lệ trong 60 giây cuối sẽ cộng thêm 60 giây vào giờ kết thúc của riêng sản phẩm này, không giới hạn số lần. Người thắng chỉ được chốt sau giờ kết thúc cuối cùng.</p>
    {a.extensions.length === 0
      ? <p className="font-body-sm text-body-sm text-outline">{isOpen(a) ? 'Chưa có lần gia hạn nào.' : 'Phiên không có lần gia hạn nào.'}</p>
      : <ol className="flex flex-col gap-1" data-testid="extension-list">{a.extensions.map((x) => <li key={x.bid_sequence} className="font-body-sm text-body-sm">Lượt đặt giá #{x.bid_sequence}: {shortTime(x.previous_ends_at)} → <strong>{shortTime(x.new_ends_at)}</strong> (+60 giây)</li>)}</ol>}
  </section>;
}
