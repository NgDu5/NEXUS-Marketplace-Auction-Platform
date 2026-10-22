package com.group04.platform.identity.internal.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

/**
 * Login. Only the e-mail is validated up front; a missing/blank password is treated exactly like a wrong one (401), whether or not
 * the account exists, so the endpoint never reveals which e-mails are registered.
 */
public record LoginRequest(@Required String email, String password) {
    public LoginRequest {
        email = strip(email); password = strip(password);
    }
}
