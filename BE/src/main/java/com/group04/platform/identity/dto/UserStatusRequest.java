package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

public record UserStatusRequest(@Required @Pattern(regexp = "ACTIVE|DISABLED", message = "Trạng thái không hợp lệ.") String status) {
    public UserStatusRequest {
        status = strip(status);
    }
}
