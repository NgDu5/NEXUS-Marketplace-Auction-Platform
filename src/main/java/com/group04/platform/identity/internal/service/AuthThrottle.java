package com.group04.platform.identity.internal.service;

import com.group04.platform.identity.internal.repository.AuthThrottleRepository;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.util.Hashing;
import com.group04.platform.platform.web.ClientAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Brute-force protection for the account endpoints (NX-18). Counters are written in their OWN transaction, so a rejected request still counts
 * even though its own transaction rolls back. Keys are hashed (an e-mail never sits in the table in clear). Two keys guard login: the e-mail
 * (5 failures / 15 min, then blocked 15 min Ã¢â‚¬â€ the same whether or not the account exists) and the caller's address (a looser limit).
 */
@Component
public class AuthThrottle {
    static final int EMAIL_LIMIT = 5, WINDOW = 900, BLOCK = 900;

    private final AuthThrottleRepository repository;
    private final TransactionTemplate separate;
    private final int perAddress, registerPerHour, guessesPerHour;

    AuthThrottle(AuthThrottleRepository repository, PlatformTransactionManager manager, @Value("${nexus.throttle.login-per-address:50}") int perAddress, @Value("${nexus.throttle.register-per-hour:30}") int registerPerHour,
                 @Value("${nexus.throttle.guess-per-hour:10}") int guessesPerHour) {
        this.repository = repository;
        this.separate = new TransactionTemplate(manager);
        this.separate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.perAddress = perAddress; this.registerPerHour = registerPerHour; this.guessesPerHour = guessesPerHour;
    }

    /** 429 while the e-mail or the address is blocked. Looks only at counters, so it answers identically for known and unknown accounts. */
    public void guardLogin(String email) {
        blockedCheck("login", key(email));
        blockedCheck("login-ip", key(ClientAddress.current()));
    }

    public void loginFailed(String email) {
        record("login", key(email), EMAIL_LIMIT, WINDOW, BLOCK);
        record("login-ip", key(ClientAddress.current()), perAddress, WINDOW, BLOCK);
    }

    public void loginSucceeded(String email) { separate.executeWithoutResult(s -> repository.clear("login", key(email))); }

    /** Registration is limited per address and hour. */
    public void guardRegister() {
        blockedCheck("register-ip", key(ClientAddress.current()));
        record("register-ip", key(ClientAddress.current()), registerPerHour, 3600, 3600);
    }

    /** True while a reset e-mail for this address may still be sent (5 per hour per e-mail); the caller stays silent when it may not. */
    public boolean mayRequestReset(String email) {
        if (repository.blockedUntil("reset-mail", key(email)) != null) return false;
        record("reset-mail", key(email), 5, 3600, 3600);
        return true;
    }

    /** Guesses of a reset token or a current password count per caller address. */
    public void guardGuess(String scope) { blockedCheck(scope, key(ClientAddress.current())); }

    public void guessFailed(String scope) { record(scope, key(ClientAddress.current()), guessesPerHour, 3600, 3600); }

    private void blockedCheck(String scope, String key) {
        Instant until = repository.blockedUntil(scope, key);
        if (until != null) throw new Failure(429, "TOO_MANY_ATTEMPTS", "BÃ¡ÂºÂ¡n Ã„â€˜ÃƒÂ£ thÃ¡Â»Â­ quÃƒÂ¡ nhiÃ¡Â»Âu lÃ¡ÂºÂ§n. Vui lÃƒÂ²ng Ã„â€˜Ã¡Â»Â£i " + Math.max(1, Duration.between(Instant.now(), until).toMinutes()) + " phÃƒÂºt rÃ¡Â»â€œi thÃ¡Â»Â­ lÃ¡ÂºÂ¡i.");
    }

    private void record(String scope, String key, int limit, int windowSeconds, int blockSeconds) {
        separate.executeWithoutResult(s -> repository.hit(scope, key, limit, windowSeconds, blockSeconds));
    }

    private static String key(String value) { return Hashing.sha256(value.toLowerCase(Locale.ROOT).strip()); }
}
