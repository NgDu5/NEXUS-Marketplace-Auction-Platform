package com.group04.platform.platform.security;

import com.group04.platform.platform.exception.Failure;
import java.util.UUID;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Authentication context + permission checks used by services (never by controllers or repositories).
 * Permissions are re-read from the database on every call: role changes apply from the next request.
 */
@Component
public class Access {
    private final AccessRepository repository;

    public Access(AccessRepository repository) {
        this.repository = repository;
    }

    /** The authenticated actor, or 401 AUTH_REQUIRED. */
    public Actor actor() {
        var a = actorOrNull();
        if (a == null) {
            throw Failure.unauthorized("Vui lòng đăng nhập.");
        }
        return a;
    }

    /** The authenticated actor, or null for anonymous callers. */
    public Actor actorOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof Actor a ? a : null;
    }

    public boolean permitted(UUID userId, String code) {
        return repository.hasPermission(userId, code);
    }

    /** Read access: the actor must currently hold `code`. */
    public Actor require(String code) {
        Actor a = actor();
        if (!permitted(a.id(), code)) {
            throw Failure.forbidden("Bạn không có quyền thực hiện thao tác này.");
        }
        return a;
    }

    /**
     * Write access. Must be the first call of a transactional use case: it locks the user row
     * (so role/status administration and writes are serialised), re-checks that the session is still live,
     * then checks the permission under that lock.
     */
    public Actor writing(String code) {
        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            throw new IllegalStateException("Access.writing must run inside the use-case transaction");
        }
        Actor a = actor();
        repository.lockUser(a.id());
        if (!repository.sessionActive(a.sessionId())) {
            throw new Failure(401, "SESSION_REVOKED", "Phiên đã hết hạn hoặc bị thu hồi.");
        }
        return require(code);
    }
}
