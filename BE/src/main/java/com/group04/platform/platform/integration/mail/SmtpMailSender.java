package com.group04.platform.platform.integration.mail;

import jakarta.mail.internet.MimeMessage;
import java.util.Properties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

/** Real delivery over SMTP, switched on by nexus.mail-mode=smtp. Host, port, account, password and sender come from the environment only; the password is never logged. */
@Component
@ConditionalOnProperty(name = "nexus.mail-mode", havingValue = "smtp")
class SmtpMailSender implements MailSender {
    private static final Logger LOG = LoggerFactory.getLogger(SmtpMailSender.class);

    private final JavaMailSenderImpl sender = new JavaMailSenderImpl();
    private final String from;

    SmtpMailSender(@Value("${nexus.mail.smtp.host:}") String host, @Value("${nexus.mail.smtp.port:587}") int port, @Value("${nexus.mail.smtp.username:}") String username,
                   @Value("${nexus.mail.smtp.password:}") String password, @Value("${nexus.mail.smtp.from:}") String from, @Value("${nexus.mail.smtp.security:starttls}") String security) {
        if (host.isBlank() || username.isBlank() || password.isBlank())
            throw new IllegalStateException("nexus.mail-mode=smtp needs NEXUS_SMTP_HOST, NEXUS_SMTP_USERNAME and NEXUS_SMTP_PASSWORD (environment only; see docs/auth-otp-google.md)");
        if (!security.equals("starttls") && !security.equals("ssl")) throw new IllegalStateException("NEXUS_SMTP_SECURITY must be starttls or ssl");
        this.from = from.isBlank() ? username : from;
        sender.setHost(host.strip());
        sender.setPort(port);
        sender.setUsername(username.strip());
        sender.setPassword(password);
        sender.setProtocol("smtp");
        sender.setDefaultEncoding("UTF-8");
        Properties props = sender.getJavaMailProperties();
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.connectiontimeout", "10000");
        props.put("mail.smtp.timeout", "10000");
        props.put("mail.smtp.writetimeout", "10000");
        if (security.equals("ssl")) props.put("mail.smtp.ssl.enable", "true");
        else { props.put("mail.smtp.starttls.enable", "true"); props.put("mail.smtp.starttls.required", "true"); }
    }

    @Override
    public boolean send(String to, String subject, String body) {
        try {
            MimeMessage message = sender.createMimeMessage();
            var helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, false);
            sender.send(message);
            return true;
        } catch (MailException | jakarta.mail.MessagingException e) {
            LOG.warn("SMTP delivery failed: {}", e.getClass().getSimpleName());
            return false;
        }
    }
}
