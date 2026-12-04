package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Size;

public record ReviewResolveRequest(@Required String decision, @Required @Size(min = 5, max = 1000, message = "Ghi chú xử lý cần 5–1000 ký tự.") String note) {
    public ReviewResolveRequest {
        decision = strip(decision); note = strip(note);
    }
}
