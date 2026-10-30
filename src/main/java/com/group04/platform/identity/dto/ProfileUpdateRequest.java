package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Messages;
import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;

public record ProfileUpdateRequest(
    @Required String fullName,
    @Required @Pattern(regexp = Messages.VN_PHONE_TEXT, message = Messages.VN_PHONE) String phone,
    String deliveryAddress) {

    public ProfileUpdateRequest {
        fullName = strip(fullName); phone = strip(phone);
    }
}
