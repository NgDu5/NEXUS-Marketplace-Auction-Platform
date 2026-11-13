package com.group04.platform.identity.service;

import com.group04.platform.identity.repository.AuthThrottleRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.web.ClientAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class AuthThrottle {
    static final int EMAIL_LIMIT = 5, WINDOW = 900, BLOCK = 900;

    private final AuthThrottleRepository repository;
    private final TransactionTemplate separate;
    private final int perAddress, registerPerHour, guessesPerHour, otpPerAddressPerHour, otpPerEmailPerHour;

    AuthThrottle(AuthThrottleRepository repository, PlatformTransactionManager manager, @Value("${nexus.throttle.login-per-address:50}") int perAddress, @Value("${nexus.throttle.register-per-hour:30}") int registerPerHour,
                 @Value("${nexus.throttle.guess-per-hour:10}") int guessesPerHour, @Value("${nexus.throttle.otp-per-address-hour:60}") int otpPerAddressPerHour,
                 @Value("${nexus.throttle.otp-per-email-hour:10}") int otpPerEmailPerHour) {
        this.repository = repository;
        this.separate = new TransactionTemplate(manager);
        this.separate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.perAddress = perAddress; this.registerPerHour = registerPerHour; this.guessesPerHour = guessesPerHour;
        this.otpPerAddressPerHour = otpPerAddressPerHour; this.otpPerEmailPerHour = otpPerEmailPerHour;
    }

    public void guardLogin(String email) {
        blockedCheck("login", key(email));
        blockedCheck("login-ip", key(ClientAddress.current()));
    }

    public void loginFailed(String email) {
        record("login", key(email), EMAIL_LIMIT, WINDOW, BLOCK);
        record("login-ip", key(ClientAddress.current()), perAddress, WINDOW, BLOCK);
    }

    public void loginSucceeded(String email) { separate.executeWithoutResult(s -> repository.clear("login", key(email))); }

    public void guardRegister() {
        blockedCheck("register-ip", key(ClientAddress.current()));
        record("register-ip", key(ClientAddress.current()), registerPerHour, 3600, 3600);
    }

    /** Counts one code e-mail against the address and the recipient (the recipient is keyed by the typed e-mail, whether or not it has an account, so the limit itself reveals nothing). */
    public void guardOtpSend(String email) {
        blockedCheck("otp-mail", key(email));
        blockedCheck("otp-ip", key(ClientAddress.current()));
        record("otp-mail", key(email), otpPerEmailPerHour, 3600, 3600);
        record("otp-ip", key(ClientAddress.current()), otpPerAddressPerHour, 3600, 3600);
    }

    public void guardGuess(String scope) { blockedCheck(scope, key(ClientAddress.current())); }

    public void guessFailed(String scope) { record(scope, key(ClientAddress.current()), guessesPerHour, 3600, 3600); }

    private void blockedCheck(String scope, String key) {
        Instant until = repository.blockedUntil(scope, key);
        if (until != null) throw new Failure(429, "TOO_MANY_ATTEMPTS", "Bạn đã thử quá nhiều lần. Vui lòng đợi " + Math.max(1, Duration.between(Instant.now(), until).toMinutes()) + " phút rồi thử lại.");
    }

    private void record(String scope, String key, int limit, int windowSeconds, int blockSeconds) {
        separate.executeWithoutResult(s -> repository.hit(scope, key, limit, windowSeconds, blockSeconds));
    }

    private static String key(String value) { return Hashing.sha256(value.toLowerCase(Locale.ROOT).strip()); }
}
