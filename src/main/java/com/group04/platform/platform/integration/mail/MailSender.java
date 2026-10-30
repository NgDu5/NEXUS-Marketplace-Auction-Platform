package com.group04.platform.platform.integration.mail;

public interface MailSender {
    boolean send(String to, String subject, String body);
}
