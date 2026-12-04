package com.group04.platform.inventory.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.NotNull;

public record AdjustRequest(@NotNull(message = Messages.WHOLE_NUMBER) Integer delta, @Required String reason) {
    public AdjustRequest {
        reason = strip(reason);
    }
}
