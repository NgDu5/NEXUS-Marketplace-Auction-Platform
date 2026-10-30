package com.group04.platform.orders.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record CartRequest(
    @Required @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID) String productId,
    @NotNull(message = Messages.WHOLE_NUMBER) @Min(value = 1, message = "Số lượng không hợp lệ.") @Max(value = 1_000_000, message = "Số lượng không hợp lệ.") Integer quantity) {

    public CartRequest {
        productId = strip(productId);
    }
}
