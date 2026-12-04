package com.group04.platform.catalog.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
    @Required @Pattern(regexp = "[A-Z][A-Z0-9_]{1,39}", message = "Mã danh mục gồm 2–40 ký tự IN HOA, số hoặc _, bắt đầu bằng chữ.") String code,
    @Required @Size(min = 2, max = 100, message = "Tên danh mục cần 2–100 ký tự.") String name) {
    public CategoryRequest {
        code = strip(code); name = strip(name);
    }
}
