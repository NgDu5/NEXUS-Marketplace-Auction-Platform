package com.group04.platform.inventory.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

public record AddressRequest(
    @Required String label,
    @Required String contactName,
    @Required @Pattern(regexp = Messages.VN_PHONE_TEXT, message = Messages.VN_PHONE) String contactPhone,
    @Required String address,
    Boolean active) {

    public AddressRequest {
        label = strip(label); contactName = strip(contactName); contactPhone = strip(contactPhone); address = strip(address);
    }

    public boolean activeFlag() { return !Boolean.FALSE.equals(active); }
}
