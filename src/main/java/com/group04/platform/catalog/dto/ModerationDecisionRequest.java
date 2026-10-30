package com.group04.platform.catalog.dto;

import static com.group04.platform.platform.validation.Text.strip;

import jakarta.validation.constraints.Size;

public record ModerationDecisionRequest(@Size(max = 1000, message = "Lý do tối đa 1000 ký tự.") String reason) {
    public ModerationDecisionRequest {
        reason = strip(reason);
    }
}
