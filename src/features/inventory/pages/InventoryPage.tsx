import { StockKpis } from '../components/StockKpis';
import { StockTable } from '../components/StockTable';
import { useStock } from '../hooks/useStock';
import { stockTotals } from '../model';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';
import { isHiddenPage } from '../../../shared/lib/hiddenPages';

export function InventoryPage() {
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const totals = stockTotals(list);
  return <>
    <SellerHeader crumb="Tồn kho" title="Tồn kho sản phẩm"
      actions={<>{!isHiddenPage('seller/inventory/ledger') && <Link to="seller/inventory/ledger" className="nx-btn-secondary"><Icon name="menu_book" className="text-[18px]" />Lịch sử tồn kho</Link>}<Link to="seller/inventory/adjust" className="nx-btn-secondary"><Icon name="tune" className="text-[18px]" />Điều chỉnh tồn</Link><Link to="seller/pickup" className="nx-btn"><Icon name="pin_drop" className="text-[18px]" />Địa điểm lấy hàng</Link></>} />
    {stock.isSuccess && <StockKpis {...totals} />}
    <StockTable list={list} images={images} pending={stock.isPending} error={stock.error} onRetry={() => void stock.refetch()} />
  </>;
}
