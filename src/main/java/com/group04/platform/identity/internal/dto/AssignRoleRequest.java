package com.group04.platform.identity.internal.dto;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

/** Exactly one role; seller onboarding is the only way to obtain SELLER. */
public record AssignRoleRequest(
    @Required @Pattern(regexp = "BUYER|SUPPORT|ADMIN", message = "Chỉ được chọn BUYER, SUPPORT hoặc ADMIN.") String role) {}
