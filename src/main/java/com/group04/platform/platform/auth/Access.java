package com.group04.platform.platform.auth;

import com.group04.platform.platform.Actor;
import com.group04.platform.platform.Failure;
import java.util.UUID;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class Access {
    private final AccessRepository repository;

    Access(AccessRepository repository) { this.repository = repository; }

    public Actor actor() {
        var a = actorOrNull();
        if (a == null) throw new Failure(401, "AUTH_REQUIRED", "Vui lòng đăng nhập.");
        return a;
    }

    public Actor actorOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof Actor a ? a : null;
    }

    public boolean permitted(UUID user, String code) { return repository.hasPermission(user, code); }

    public Actor require(String code) {
        Actor a = actor();
        if (!permitted(a.id(), code)) throw new Failure(403, "PERMISSION_DENIED", "Bạn không có quyền thực hiện thao tác này.");
        return a;
    }

    public Actor writing(String code) {
        if (!TransactionSynchronizationManager.isActualTransactionActive()) throw new IllegalStateException("Access.writing must run inside the use-case transaction");
        Actor a = actor();
        repository.lockUser(a.id());
        if (!repository.sessionActive(a.sessionId())) throw new Failure(401, "SESSION_REVOKED", "Phiên đã hết hạn hoặc bị thu hồi.");
        return require(code);
    }
}
