package com.group04.platform.platform.integration.mail;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "nexus.mail-mode", havingValue = "none")
class DisabledMailSender implements MailSender {
    @Override
    public boolean send(String to, String subject, String body) { return false; }
}
