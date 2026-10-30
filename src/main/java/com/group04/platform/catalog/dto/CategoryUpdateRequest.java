package com.group04.platform.catalog.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryUpdateRequest(
    @Required @Size(min = 2, max = 100, message = "Tên danh mục cần 2–100 ký tự.") String name,
    @Required @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái danh mục không hợp lệ.") String status,
    @NotNull(message = Messages.WHOLE_NUMBER) Integer version) {
    public CategoryUpdateRequest {
        name = strip(name); status = strip(status);
    }
}
