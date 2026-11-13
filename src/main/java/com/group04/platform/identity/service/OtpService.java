package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.OtpChallenge;
import com.group04.platform.identity.model.OtpPurpose;
import com.group04.platform.identity.repository.OtpChallengeRepository;
import com.group04.platform.identity.repository.OtpChallengeRepository.Row;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.crypto.DemoSigner;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Six-digit e-mail codes for sign-up, sign-in and password recovery.
 * A code lives {@code ttl-seconds}, is spent on first success, and is stored only as an HMAC bound to its challenge. Each challenge allows {@code max-attempts} guesses
 * and {@code max-resends} new codes, at least {@code resend-cooldown-seconds} apart. A request that finds no account still returns a challenge (a decoy that is never mailed and cannot be answered),
 * so the API never reveals who is registered.
 */
@Service
public class OtpService {
    public static final int CODE_LENGTH = 6;
    private static final int CHALLENGE_LIFETIME_HOURS = 1;
    private static final String GUESS_SCOPE = "otp-verify";

    public enum Delivery { CODE, ACCOUNT_EXISTS, NONE }

    public record Verified(UUID challengeId, String email, UUID userId, String payload) {}

    private enum Why { WRONG, GONE, LOCKED }

    private record Attempt(Verified verified, Why why, int left) {}

    private final OtpChallengeRepository challenges;
    private final AuthThrottle throttle;
    private final OtpMailer mailer;
    private final DemoSigner signer;
    private final TransactionTemplate separate;
    private final SecureRandom random = new SecureRandom();
    private final boolean enabled;
    private final int ttlSeconds, maxAttempts, maxResends, cooldownSeconds;

    OtpService(OtpChallengeRepository challenges, AuthThrottle throttle, OtpMailer mailer, DemoSigner signer, PlatformTransactionManager manager, @Value("${nexus.auth.otp.enabled:true}") boolean enabled,
               @Value("${nexus.auth.otp.ttl-seconds:300}") int ttlSeconds, @Value("${nexus.auth.otp.max-attempts:5}") int maxAttempts, @Value("${nexus.auth.otp.max-resends:5}") int maxResends,
               @Value("${nexus.auth.otp.resend-cooldown-seconds:60}") int cooldownSeconds) {
        this.challenges = challenges; this.throttle = throttle; this.mailer = mailer; this.signer = signer;
        this.separate = new TransactionTemplate(manager);
        this.separate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.enabled = enabled; this.ttlSeconds = ttlSeconds; this.maxAttempts = maxAttempts; this.maxResends = maxResends; this.cooldownSeconds = cooldownSeconds;
    }

    /** False only for automated tests and demo environments: sign-up and sign-in then work with the password alone. Password recovery always uses a code. */
    public boolean enabled() { return enabled; }

    public static String mask(String email) {
        int at = email.indexOf('@');
        return at <= 1 ? "***" + email.substring(Math.max(at, 0)) : email.charAt(0) + "***" + email.substring(at);
    }

    /** Starts a challenge. A decoy (no user and no payload) is stored like any other but never mailed. */
    @Transactional
    public OtpChallenge start(OtpPurpose purpose, String email, UUID userId, String payload, Delivery delivery) {
        throttle.guardOtpSend(email);
        challenges.purgeOlderThanHours(24);
        UUID id = UUID.randomUUID();
        String code = newCode();
        Row row = challenges.insert(id, purpose.name(), email, userId, hash(id, code), payload, maxAttempts, ttlSeconds);
        switch (delivery) {
            case CODE -> mailer.sendCode(email, purpose, code);
            case ACCOUNT_EXISTS -> mailer.sendAccountExists(email);
            case NONE -> { }
        }
        return view(row);
    }

    @Transactional
    public OtpChallenge resend(UUID id) {
        if (id == null) throw gone();
        Row row = challenges.lock(id);
        if (row == null || row.consumedAt() != null || row.createdAt().isBefore(Instant.now().minus(Duration.ofHours(CHALLENGE_LIFETIME_HOURS)))) throw gone();
        if (row.resendCount() >= maxResends) throw new Failure(429, "OTP_RESEND_LIMIT", "Bạn đã gửi lại mã quá số lần cho phép. Hãy quay lại và bắt đầu lại.");
        Instant next = row.lastSentAt().plusSeconds(cooldownSeconds);
        if (Instant.now().isBefore(next)) throw new Failure(429, "OTP_RESEND_WAIT", "Vui lòng đợi " + (Duration.between(Instant.now(), next).toSeconds() + 1) + " giây rồi gửi lại mã.");
        throttle.guardOtpSend(row.email());
        String code = newCode();
        Row fresh = challenges.reissue(id, hash(id, code), ttlSeconds);
        if (row.deliverable()) mailer.sendCode(row.email(), OtpPurpose.valueOf(row.purpose()), code);
        return view(fresh);
    }

    /** Checks the code and, on success, spends the challenge. A wrong guess is counted even though the request fails. */
    public Verified verify(UUID id, OtpPurpose purpose, String code) {
        if (id == null) throw gone();
        if (code == null || !code.matches("[0-9]{" + CODE_LENGTH + "}")) throw Failure.invalid("Mã xác minh gồm " + CODE_LENGTH + " chữ số.");
        throttle.guardGuess(GUESS_SCOPE);
        Attempt attempt = separate.execute(status -> attempt(id, purpose, code));
        if (attempt.verified() != null) return attempt.verified();
        if (attempt.why() == Why.WRONG) {
            throttle.guessFailed(GUESS_SCOPE);
            throw new Failure(422, "OTP_INVALID", attempt.left() > 0 ? "Mã xác minh không đúng. Bạn còn " + attempt.left() + " lần thử." : "Mã xác minh không đúng và đã hết lượt thử. Hãy gửi lại mã mới.");
        }
        if (attempt.why() == Why.LOCKED) throw new Failure(429, "OTP_LOCKED", "Bạn đã nhập sai quá nhiều lần. Hãy gửi lại mã mới.");
        throw gone();
    }

    private Attempt attempt(UUID id, OtpPurpose purpose, String code) {
        Row row = challenges.claimAttempt(id, purpose.name());
        if (row == null) {
            Row seen = challenges.find(id);
            boolean live = seen != null && seen.purpose().equals(purpose.name()) && seen.consumedAt() == null && seen.expiresAt().isAfter(Instant.now());
            return new Attempt(null, live && seen.attempts() >= seen.maxAttempts() ? Why.LOCKED : Why.GONE, 0);
        }
        boolean match = MessageDigest.isEqual(hash(id, code).getBytes(StandardCharsets.UTF_8), row.codeHash().getBytes(StandardCharsets.UTF_8));
        if (!match) return new Attempt(null, Why.WRONG, row.maxAttempts() - row.attempts());
        challenges.consume(id);
        return new Attempt(new Verified(id, row.email(), row.userId(), row.payload()), null, 0);
    }

    private OtpChallenge view(Row row) {
        Instant next = row.lastSentAt().plusSeconds(cooldownSeconds), now = Instant.now();
        return new OtpChallenge(row.id(), row.purpose(), mask(row.email()), row.expiresAt(), next, Math.max(0, Duration.between(now, row.expiresAt()).toSeconds()), Math.max(0, Duration.between(now, next).toSeconds() + (now.isBefore(next) ? 1 : 0)),
            Math.max(0, maxResends - row.resendCount()), CODE_LENGTH);
    }

    private String newCode() { return String.format("%0" + CODE_LENGTH + "d", random.nextInt((int) Math.pow(10, CODE_LENGTH))); }

    private String hash(UUID id, String code) { return signer.sign("otp:" + id + ":" + code); }

    private static Failure gone() { return new Failure(422, "OTP_EXPIRED", "Mã xác minh đã hết hạn hoặc không còn hiệu lực. Hãy gửi lại mã mới."); }
}
