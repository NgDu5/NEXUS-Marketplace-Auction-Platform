package com.group04.platform.support;

import com.group04.platform.platform.integration.mail.MailSender;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

@TestConfiguration
public class CapturedMail {
    public record Sent(String to, String subject, String body) {}

    public static final List<Sent> SENT = new CopyOnWriteArrayList<>();

    @Bean
    @Primary
    MailSender capturingMailSender() {
        return (to, subject, body) -> {
            SENT.add(new Sent(to, subject, body));
            return true;
        };
    }

    public static String lastResetToken(String email) {
        for (int i = SENT.size() - 1; i >= 0; i--) {
            var m = SENT.get(i);
            if (!m.to().equalsIgnoreCase(email)) continue;
            Matcher found = Pattern.compile("reset-password\\?token=([A-Za-z0-9_-]+)").matcher(m.body());
            if (found.find()) return found.group(1);
        }
        return null;
    }

    public static long countTo(String email) { return SENT.stream().filter((m) -> m.to().equalsIgnoreCase(email)).count(); }
}
