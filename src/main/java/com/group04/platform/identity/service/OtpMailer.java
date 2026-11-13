package com.group04.platform.identity.service;

import com.group04.platform.identity.model.OtpPurpose;
import com.group04.platform.platform.integration.mail.MailSender;
import jakarta.annotation.PreDestroy;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Sends the code mails after the transaction has committed (a rolled-back request never mails a code that does not exist) and, by default, off the request thread so the answer takes as long for an unknown address as for a known one. */
@Component
class OtpMailer {
    private static final Logger LOG = LoggerFactory.getLogger(OtpMailer.class);

    private final MailSender mail;
    private final boolean async;
    private final int ttlMinutes;
    private final ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();

    OtpMailer(MailSender mail, @Value("${nexus.auth.otp.async-mail:true}") boolean async, @Value("${nexus.auth.otp.ttl-seconds:300}") int ttlSeconds) {
        this.mail = mail; this.async = async; this.ttlMinutes = Math.max(1, ttlSeconds / 60);
    }

    void sendCode(String email, OtpPurpose purpose, String code) {
        dispatch(email, "Mã xác minh Nexus: " + code, "Mã xác minh " + purpose.reason() + " của bạn là:\n\n    " + code + "\n\nMã có hiệu lực trong " + ttlMinutes + " phút và chỉ dùng được một lần.\n"
            + "Không chia sẻ mã này với bất kỳ ai, kể cả nhân viên Nexus.\nNếu bạn không yêu cầu, hãy bỏ qua email này; tài khoản của bạn vẫn an toàn.");
    }

    void sendAccountExists(String email) {
        dispatch(email, "Có người vừa đăng ký Nexus bằng email này", "Có người vừa đăng ký tài khoản Nexus bằng địa chỉ email này, nhưng email này đã có tài khoản.\n"
            + "Nếu là bạn, hãy đăng nhập hoặc chọn \"Quên mật khẩu\" nếu cần.\nNếu không phải bạn, hãy bỏ qua email này; không có gì thay đổi.");
    }

    private void dispatch(String to, String subject, String body) {
        Runnable send = () -> {
            try {
                if (!mail.send(to, subject, body)) LOG.warn("Auth mail was not delivered (mail mode does not send)");
            } catch (RuntimeException e) {
                LOG.warn("Auth mail failed: {}", e.getClass().getSimpleName());
            }
        };
        Runnable job = async ? () -> executor.execute(send) : send;
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { job.run(); }
            });
        } else job.run();
    }

    @PreDestroy void stop() { executor.shutdown(); }
}
