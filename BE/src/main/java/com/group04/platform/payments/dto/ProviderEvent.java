package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import com.group04.platform.platform.validation.VndAmount;

public record ProviderEvent(@Required String reference, @Required String status, @Required String transactionId, @Required @VndAmount String amount, @Required String eventAt) {
    public ProviderEvent {
        reference = strip(reference); status = strip(status); transactionId = strip(transactionId); amount = strip(amount); eventAt = strip(eventAt);
    }
}
