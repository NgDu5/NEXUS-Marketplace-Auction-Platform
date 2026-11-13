import { StockKpis } from '../components/StockKpis';
import { StockTable } from '../components/StockTable';
import { useStock } from '../hooks/useStock';
import { stockTotals } from '../model';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function InventoryPage() {
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const totals = stockTotals(list);
  return <>
    <SellerHeader crumb="Tồn kho & vị thế" title="Vị thế & cân bằng tồn kho sản phẩm"
      actions={<><Link to="seller/inventory/ledger" className="nx-btn-secondary"><Icon name="menu_book" className="text-[18px]" />Sổ cái & giữ chỗ</Link><Link to="seller/inventory/adjust" className="nx-btn-secondary"><Icon name="tune" className="text-[18px]" />Phiếu điều chỉnh</Link><Link to="seller/pickup" className="nx-btn"><Icon name="pin_drop" className="text-[18px]" />Địa điểm lấy hàng</Link></>} />
    <StockKpis {...totals} />
    <StockTable list={list} images={images} pending={stock.isPending} error={stock.error} />
  </>;
}
