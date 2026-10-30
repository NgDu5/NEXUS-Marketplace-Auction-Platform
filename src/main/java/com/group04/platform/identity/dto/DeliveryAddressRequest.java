package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DeliveryAddressRequest(
    @Required @Size(min = 1, max = 100, message = "Nhãn địa chỉ tối đa 100 ký tự.") String label,
    @Required @Size(min = 2, max = 150, message = "Tên người nhận cần 2–150 ký tự.") String recipientName,
    @Required @Pattern(regexp = Messages.VN_PHONE_TEXT, message = "Số điện thoại nhận chưa hợp lệ.") String recipientPhone,
    @Required String provinceCode,
    @Required String wardCode,
    @Required @Size(min = 5, max = 200, message = "Địa chỉ chi tiết (số nhà, đường…) cần 5–200 ký tự.")
    @Pattern(regexp = "(?s).*[\\p{L}].*", message = "Địa chỉ chi tiết phải có chữ, ví dụ số nhà và tên đường.") String streetLine,
    Boolean makeDefault) {

    public DeliveryAddressRequest {
        label = strip(label); recipientName = strip(recipientName); recipientPhone = strip(recipientPhone); provinceCode = strip(provinceCode); wardCode = strip(wardCode); streetLine = strip(streetLine);
    }
}
