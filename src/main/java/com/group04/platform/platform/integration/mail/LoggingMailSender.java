package com.group04.platform.platform.integration.mail;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "nexus.mail-mode", havingValue = "log", matchIfMissing = true)
class LoggingMailSender implements MailSender {
    private static final Logger LOG = LoggerFactory.getLogger(LoggingMailSender.class);

    @Override
    public boolean send(String to, String subject, String body) {
        LOG.info("[DEMO MAIL, not delivered anywhere] to={} subject={}\n{}", to, subject, body);
        return true;
    }
}
