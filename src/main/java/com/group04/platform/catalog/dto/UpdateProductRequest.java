package com.group04.platform.catalog.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Attributes;
import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProductRequest(
    @Pattern(regexp = "NEW|USED", message = "Tình trạng/trạng thái không hợp lệ.") String condition,
    @Required @Pattern(regexp = "DRAFT|ACTIVE|INACTIVE|ARCHIVED", message = "Tình trạng/trạng thái không hợp lệ.") String status,
    @Required @Pattern(regexp = "(?s)(/assets/|/api/v1/media/|https://).*", message = "Ảnh dùng ảnh đã tải lên, đường dẫn /assets/ hoặc HTTPS.") String image,
    @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String categoryId,
    @Required String title,
    @Required String description,
    @VndAmount String price,
    @NotNull(message = Messages.WHOLE_NUMBER) Integer version,
    @Pattern(regexp = "FIXED_PRICE|AUCTION", message = "Hình thức bán chỉ là FIXED_PRICE hoặc AUCTION.") String saleMode,
    @VndAmount String estimatedValue,
    @Size(max = 500, message = "Căn cứ giá trị ước tính tối đa 500 ký tự.") String estimateBasis,
    @Size(max = 20, message = "Tối đa 20 thuộc tính sản phẩm.") java.util.Map<String, String> attributes,
    @Size(max = 5, message = "Tối đa 5 ảnh giấy tờ.") java.util.List<String> documents,
    @Size(max = 8, message = "Tối đa 8 ảnh chụp thêm.") java.util.List<String> gallery) {

    public UpdateProductRequest {
        condition = condition == null || condition.isBlank() ? null : strip(condition); status = strip(status); image = strip(image); categoryId = strip(categoryId);
        title = strip(title); description = strip(description); price = price == null || price.isBlank() ? null : strip(price);
        estimatedValue = estimatedValue == null || estimatedValue.isBlank() ? null : strip(estimatedValue); estimateBasis = estimateBasis == null || estimateBasis.isBlank() ? null : strip(estimateBasis);
        saleMode = saleMode == null || saleMode.isBlank() ? null : saleMode.strip();
        attributes = Attributes.clean(attributes);
        documents = Attributes.cleanList(documents, true);
        gallery = Attributes.cleanList(gallery, true);
    }
}
