package com.group04.platform.identity.internal;

import com.group04.platform.identity.internal.dto.AuthResponses.IdOnly;
import com.group04.platform.identity.internal.dto.AuthResponses.LoggedIn;
import com.group04.platform.identity.internal.dto.AuthResponses.Message;
import com.group04.platform.identity.internal.dto.AuthResponses.Profile;
import com.group04.platform.identity.internal.dto.AuthResponses.Registered;
import com.group04.platform.identity.internal.dto.AuthResponses.Session;
import com.group04.platform.identity.internal.dto.LoginRequest;
import com.group04.platform.identity.internal.dto.ProfileUpdateRequest;
import com.group04.platform.identity.internal.repository.AuthSessionRepository;
import com.group04.platform.identity.internal.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.Access;
import com.group04.platform.platform.Hashing;
import com.group04.platform.platform.RequestValidator;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Accounts of the signed-in user: registration, opaque-token login/logout, own sessions and own profile. */
@Service
public class AccountService {
    private final UserRepository users;
    private final AuthSessionRepository sessions;
    private final Access access;
    private final RequestValidator validator;
    private final PasswordEncoder passwords;
    private final SecureRandom random = new SecureRandom();
    private final String unknownAccountHash;
    private final AuthThrottle throttle;

    AccountService(UserRepository users, AuthSessionRepository sessions, Access access, RequestValidator validator, PasswordEncoder passwords, AuthThrottle throttle) {
        this.users = users; this.sessions = sessions; this.access = access; this.validator = validator; this.passwords = passwords; this.throttle = throttle;
        this.unknownAccountHash = passwords.encode(UUID.randomUUID().toString());
    }

    /**
     * One answer for every way of failing (unknown e-mail, wrong password, missing/blank password): 401 INVALID_CREDENTIALS, so the
     * response never reveals whether an account exists (NX-22). A bcrypt comparison is always performed, against a dummy hash when the
     * account is unknown, so timing does not give it away either.
     */
    @Transactional
    public LoggedIn login(LoginRequest req) {
        validator.check(req);
        String email = req.email().toLowerCase(Locale.ROOT);
        throttle.guardLogin(email);
        var user = users.lockActiveByEmail(email);
        String password = req.password();
        boolean usable = password != null && !password.isBlank() && password.length() <= 4000;
        boolean matches = passwords.matches(usable ? password : "", user != null ? user.passwordHash() : unknownAccountHash);
        if (!matches || user == null || !usable) {
            throttle.loginFailed(email); // own transaction: the failed attempt counts even though this one rolls back
            throw new Failure(401, "INVALID_CREDENTIALS", "Email hoÃ¡ÂºÂ·c mÃ¡ÂºÂ­t khÃ¡ÂºÂ©u khÃƒÂ´ng Ã„â€˜ÃƒÂºng.");
        }
        throttle.loginSucceeded(email);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        var session = sessions.create(user.id(), Hashing.sha256(token));
        return new LoggedIn(token, session.id(), session.expiresAt(), "OPAQUE_BEARER_SESSION");
    }

    @Transactional
    public Message logout() {
        sessions.revoke(access.actor().sessionId());
        return new Message("Ã„ÂÃƒÂ£ Ã„â€˜Ã„Æ’ng xuÃ¡ÂºÂ¥t phiÃƒÂªn hiÃ¡Â»â€¡n tÃ¡ÂºÂ¡i.");
    }

    public List<Session> mySessions() { return sessions.ofUser(access.actor().id()); }

    @Transactional
    public IdOnly revokeSession(UUID id) {
        var actor = access.actor();
        sessions.requireOwned(id, actor.id());
        sessions.revoke(id);
        return new IdOnly(id);
    }

    public Profile me() { return users.profile(access.actor().id()); }

    @Transactional
    public Profile updateProfile(ProfileUpdateRequest req) {
        var actor = access.writing("PROFILE.UPDATE");
        validator.check(req);
        users.updateProfile(actor.id(), req.fullName(), req.phone());
        return users.profile(actor.id());
    }
}
