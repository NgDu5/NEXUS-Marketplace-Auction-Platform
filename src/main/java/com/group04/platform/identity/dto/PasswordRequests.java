package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

public final class PasswordRequests {
    private PasswordRequests() {}

    public record Change(@Required String currentPassword, @Required String newPassword) {
        public Change { currentPassword = strip(currentPassword); newPassword = strip(newPassword); }
    }

    public record Forgot(@Required String email) {
        public Forgot { email = strip(email); }
    }

    public record Reset(@Required String token, @Required String newPassword) {
        public Reset { token = strip(token); newPassword = strip(newPassword); }
    }
}
