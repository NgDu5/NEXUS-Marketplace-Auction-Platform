package com.group04.platform.identity.service;

import com.group04.platform.identity.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.dto.AuthResponses.Providers;
import com.group04.platform.identity.repository.UserIdentityRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.integration.google.GoogleIdTokenVerifier;
import com.group04.platform.platform.integration.google.GoogleIdentity;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * "Continue with Google". The ID token is verified on the server; the account is matched by Google's stable subject first, then by the verified e-mail.
 * Google can only create or open a BUYER account: sellers and staff keep signing in with their password (and code), and the one-account-one-role rule is untouched.
 */
@Service
public class GoogleSignInService {
    private static final String PROVIDER = "GOOGLE";
    private static final String BUYER = "BUYER";

    private final GoogleIdTokenVerifier verifier;
    private final UserRepository users;
    private final UserIdentityRepository identities;
    private final SessionIssuer issuer;
    private final AuthThrottle throttle;
    private final AuditLog audit;
    private final PasswordEncoder passwords;
    private final OtpService otp;
    private final ConsentService consents;
    private final SecureRandom random = new SecureRandom();

    GoogleSignInService(GoogleIdTokenVerifier verifier, UserRepository users, UserIdentityRepository identities, SessionIssuer issuer, AuthThrottle throttle, AuditLog audit, PasswordEncoder passwords, OtpService otp, ConsentService consents) {
        this.consents = consents; this.verifier = verifier; this.users = users; this.identities = identities; this.issuer = issuer; this.throttle = throttle; this.audit = audit; this.passwords = passwords; this.otp = otp;
    }

    public Providers providers() { return new Providers(new Providers.Google(verifier.enabled(), verifier.enabled() ? verifier.clientId() : null), new Providers.Otp(otp.enabled(), OtpService.CODE_LENGTH)); }

    @Transactional
    public LoggedIn signIn(String credential) {
        if (!verifier.enabled()) throw new Failure(503, "GOOGLE_NOT_CONFIGURED", "Đăng nhập bằng Google chưa được bật trên hệ thống này.");
        throttle.guardGuess("google-login");
        GoogleIdentity google;
        try {
            google = verifier.verify(credential);
        } catch (Failure e) {
            if (e.status == 401) throttle.guessFailed("google-login");
            throw e;
        }
        UUID user = identities.userOf(PROVIDER, google.subject());
        if (user != null) {
            requireUsableBuyer(user);
        } else {
            var existing = users.findByEmail(google.email());
            if (existing == null) {
                user = users.insert(google.email(), displayName(google), "", passwords.encode(unusablePassword()), null, BUYER, true);
                identities.link(PROVIDER, google.subject(), user, google.email());
                audit.record("google-register:" + user, user, "USER.REGISTER", "BUYER account created from a verified Google identity");
                // the sign-in page says that continuing with Google accepts these two documents
                consents.record(user, "TERMS", "PRIVACY");
            } else {
                if (!existing.status().equals("ACTIVE")) throw new Failure(403, "ACCOUNT_UNAVAILABLE", "Tài khoản này hiện không thể đăng nhập. Vui lòng liên hệ hỗ trợ.");
                if (!existing.role().equals(BUYER)) throw new Failure(403, "GOOGLE_BUYER_ONLY", "Email này thuộc tài khoản không phải Người mua. Hãy đăng nhập bằng email và mật khẩu.");
                if (identities.subjectOf(PROVIDER, existing.id()) != null) throw new Failure(403, "GOOGLE_ACCOUNT_MISMATCH", "Tài khoản Nexus này đã liên kết với một tài khoản Google khác.");
                user = existing.id();
                identities.link(PROVIDER, google.subject(), user, google.email());
                users.markEmailVerified(user);
                audit.record("google-link:" + user, user, "USER.GOOGLE_LINKED", "Verified Google identity linked to the existing BUYER account");
            }
        }
        return issuer.open(user);
    }

    private void requireUsableBuyer(UUID user) {
        if (!users.isActive(user)) throw new Failure(403, "ACCOUNT_UNAVAILABLE", "Tài khoản này hiện không thể đăng nhập. Vui lòng liên hệ hỗ trợ.");
        if (!users.roleCode(user).equals(BUYER)) throw new Failure(403, "GOOGLE_BUYER_ONLY", "Tài khoản này không phải Người mua. Hãy đăng nhập bằng email và mật khẩu.");
    }

    private static String displayName(GoogleIdentity google) {
        String name = google.name().isBlank() ? google.email().substring(0, google.email().indexOf('@')) : google.name();
        return name.length() > 100 ? name.substring(0, 100) : name;
    }

    /** A Google-created account has no password anyone knows; the owner can set one through "Quên mật khẩu" if they ever want to sign in without Google. */
    private String unusablePassword() {
        byte[] bytes = new byte[48];
        random.nextBytes(bytes);
        return Base64.getEncoder().encodeToString(bytes);
    }
}
