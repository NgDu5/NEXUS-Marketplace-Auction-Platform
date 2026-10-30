package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

public record LoginRequest(@Required String email, String password) {
    public LoginRequest {
        email = strip(email); password = strip(password);
    }
}
