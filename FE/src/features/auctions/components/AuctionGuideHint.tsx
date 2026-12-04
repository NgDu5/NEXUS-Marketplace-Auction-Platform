import { GuideHint } from '../../../shared/ui/GuideHint';

/** Circular "?" trigger beside the Auction Editor title explaining how to configure and schedule a lot. */
export function AuctionGuideHint() {
  return (
    <GuideHint
      title="Hướng dẫn tạo phiên đấu giá"
      triggerTestId="auction-guide-trigger"
      tooltipTestId="auction-guide-tooltip"
    >
      <div>
        <p className="font-label-md text-label-md text-[#DBC39C]">1. Chọn sản phẩm &amp; phiên chung</p>
        <p className="mt-0.5 leading-relaxed">
          Chọn sản phẩm đã được duyệt, còn tồn khả dụng và chưa có phiên mở; sau đó chọn một phiên chung còn suất tham gia.
        </p>
      </div>
      <div>
        <p className="font-label-md text-label-md text-[#DBC39C]">2. Thiết lập các mức giá</p>
        <p className="mt-0.5 leading-relaxed">
          Giá khởi điểm từ <strong>50.000 ₫</strong> (trong khoảng <strong>10%–100%</strong> giá trị ước tính nếu có), bước giá từ <strong>10.000 ₫</strong> đến tối đa <strong>20%</strong> giá khởi điểm, giá sàn tối đa <strong>150%</strong> giá trị ước tính và giá mua ngay từ <strong>130%</strong> giá khởi điểm (tối đa <strong>130.000.000 ₫</strong>).
        </p>
      </div>
      <div>
        <p className="font-label-md text-label-md text-[#DBC39C]">3. Lưu nháp hoặc lên lịch</p>
        <p className="mt-0.5 leading-relaxed">
          <strong>Lưu bản nháp</strong> không giữ tồn kho; nhấn <strong>Lưu &amp; lên lịch phiên</strong> để giữ 1 sản phẩm và đưa lên sàn đúng giờ phiên chung.
        </p>
      </div>
    </GuideHint>
  );
}
