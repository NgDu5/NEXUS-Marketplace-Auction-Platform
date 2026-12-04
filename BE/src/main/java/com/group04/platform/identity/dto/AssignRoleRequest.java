package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

public record AssignRoleRequest(@Required @Pattern(regexp = "[A-Z][A-Z0-9_]{1,39}", message = "Mã vai trò không hợp lệ.") String role) {
    public AssignRoleRequest { role = strip(role); }
}
