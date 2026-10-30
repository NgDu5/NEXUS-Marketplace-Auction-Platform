package com.group04.platform.catalog.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public record CreateProductRequest(
    @Required @Pattern(regexp = "NEW|USED", message = "Tình trạng/trạng thái không hợp lệ.") String condition,
    @Required @Pattern(regexp = "DRAFT|ACTIVE|INACTIVE|ARCHIVED", message = "Tình trạng/trạng thái không hợp lệ.") String status,
    @Required @Pattern(regexp = "(?s)(/assets/|/api/v1/media/|https://).*", message = "Ảnh dùng ảnh đã tải lên, đường dẫn /assets/ hoặc HTTPS.") String image,
    @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String categoryId,
    @Required String title,
    @Required String description,
    @Required @VndAmount String price,
    @Pattern(regexp = "FIXED_PRICE|AUCTION", message = "Hình thức bán chỉ là FIXED_PRICE hoặc AUCTION.") String saleMode,
    @Min(value = 0, message = "Số lượng nhập ban đầu từ 0 đến 100.000.") @Max(value = 100000, message = "Số lượng nhập ban đầu từ 0 đến 100.000.") Integer initialQuantity) {

    public CreateProductRequest {
        condition = strip(condition); status = strip(status); image = strip(image); categoryId = strip(categoryId);
        title = strip(title); description = strip(description); price = strip(price);
        saleMode = saleMode == null || saleMode.isBlank() ? "FIXED_PRICE" : saleMode.strip();
        initialQuantity = initialQuantity == null ? 0 : initialQuantity;
    }
}
