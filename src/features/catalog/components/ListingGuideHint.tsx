import { GuideHint } from '../../../shared/ui/GuideHint';

/** Circular "?" trigger beside the Seller Products title that reveals the "Cách Đăng bán & Đăng đấu giá" guide on hover or focus. */
export function ListingGuideHint() {
  return (
    <GuideHint
      title="Cách Đăng bán & Đăng đấu giá"
      triggerTestId="listing-guide-trigger"
      tooltipTestId="listing-guide-tooltip"
    >
      <div>
        <p className="font-label-md text-label-md text-[#DBC39C]">1. Đăng bán (giá cố định)</p>
        <p className="mt-0.5 leading-relaxed">
          Nhấn <strong>+ Đăng bán</strong>, nhập thông tin, giá niêm yết, tồn ban đầu và ảnh rồi lưu. Sau đó nhấn{' '}
          <strong>Gửi duyệt</strong> tại danh sách để nhân viên kiểm duyệt trước khi mở bán.
        </p>
      </div>
      <div>
        <p className="font-label-md text-label-md text-[#DBC39C]">2. Đăng đấu giá (độc bản)</p>
        <p className="mt-0.5 leading-relaxed">
          Nhấn <strong>Đăng đấu giá</strong>, điền đầy đủ thông tin theo danh mục, giá trị ước tính (kèm chứng từ nếu có) rồi lưu. Sau khi <strong>Gửi duyệt</strong> và được duyệt, vào mục <strong>Tạo phiên đấu giá</strong> để lên lịch phiên.
        </p>
      </div>
    </GuideHint>
  );
}
