package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import java.util.UUID;

public final class OtpRequests {
    private OtpRequests() {}

    public record Verify(UUID challengeId, @Required String code) {
        public Verify { code = strip(code); }
    }

    public record Resend(UUID challengeId) {}

    public record GoogleCredential(@Required String credential) {
        public GoogleCredential { credential = strip(credential); }
    }

    public record Refresh(String refreshToken) {}
}
