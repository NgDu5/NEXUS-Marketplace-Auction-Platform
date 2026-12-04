package com.group04.platform.inventory.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

/** A pickup point. Send provinceCode, wardCode and streetLine (the same pickers as the buyer's address book); {@code address} (free text) is only for old clients. */
public record AddressRequest(
    @Required String label,
    @Required String contactName,
    @Required @Pattern(regexp = Messages.VN_PHONE_TEXT, message = Messages.VN_PHONE) String contactPhone,
    String address,
    String provinceCode,
    String wardCode,
    String streetLine,
    Boolean active) {

    public AddressRequest {
        label = strip(label); contactName = strip(contactName); contactPhone = strip(contactPhone); address = strip(address);
        provinceCode = strip(provinceCode); wardCode = strip(wardCode); streetLine = strip(streetLine);
    }

    public boolean activeFlag() { return !Boolean.FALSE.equals(active); }

    public boolean structured() { return provinceCode != null && !provinceCode.isBlank() && wardCode != null && !wardCode.isBlank(); }
}
