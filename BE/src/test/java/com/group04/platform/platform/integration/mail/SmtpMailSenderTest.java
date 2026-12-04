package com.group04.platform.platform.integration.mail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

/** Real delivery is opt-in and fails closed: a half-filled SMTP configuration stops the start-up with the variable names, never with a secret. */
class SmtpMailSenderTest {
    @Test
    void anIncompleteConfigurationStopsTheStartUpWithoutEchoingAnyValue() {
        assertThatThrownBy(() -> new SmtpMailSender("", 587, "user", "super-secret-value", "", "starttls")).isInstanceOf(IllegalStateException.class).hasMessageContaining("NEXUS_SMTP_HOST").hasMessageNotContaining("super-secret-value");
        assertThatThrownBy(() -> new SmtpMailSender("smtp.example.invalid", 587, "", "super-secret-value", "", "starttls")).isInstanceOf(IllegalStateException.class).hasMessageContaining("NEXUS_SMTP_USERNAME");
        assertThatThrownBy(() -> new SmtpMailSender("smtp.example.invalid", 587, "user", " ", "", "starttls")).isInstanceOf(IllegalStateException.class).hasMessageContaining("NEXUS_SMTP_PASSWORD");
        assertThatThrownBy(() -> new SmtpMailSender("smtp.example.invalid", 587, "user", "pw", "", "plain")).isInstanceOf(IllegalStateException.class).hasMessageContaining("NEXUS_SMTP_SECURITY");
    }

    @Test
    void aCompleteConfigurationBuildsAndAnUnreachableServerReportsFailureInsteadOfThrowing() {
        var sender = new SmtpMailSender("127.0.0.1", 1, "user", "pw", "Nexus <no-reply@example.invalid>", "starttls");
        assertThat(sender.send("ai-do@example.invalid", "Mã xác minh", "nội dung")).as("connection refused is a failed delivery, not an exception").isFalse();
    }
}
