package com.group04.platform.orders.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CheckoutRequest(
    @NotNull(message = "Đơn phải có 1–50 dòng hàng.") @Size(min = 1, max = 50, message = "Đơn phải có 1–50 dòng hàng.") List<@NotNull(message = "Dòng hàng không hợp lệ.") @Valid Line> items,
    @Required @Pattern(regexp = Messages.UUID_TEXT, message = "Hãy chọn địa chỉ nhận hàng.") String addressId,
    String quoteReference,
    @Size(max = 3, message = "Mỗi đơn dùng tối đa một mã của sàn, một mã của cửa hàng và một mã miễn phí vận chuyển.") List<String> couponCodes) {

    public CheckoutRequest {
        addressId = strip(addressId); quoteReference = strip(quoteReference); couponCodes = couponCodes == null ? List.of() : couponCodes;
    }

    public record Line(
        @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String productId,
        @NotNull(message = "Số lượng không hợp lệ.") Integer quantity) {
        public Line {
            productId = strip(productId);
        }
    }
}
