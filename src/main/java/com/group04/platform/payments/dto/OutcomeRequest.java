package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

public record OutcomeRequest(@Required String outcome) {
    public OutcomeRequest {
        outcome = strip(outcome);
    }
}
