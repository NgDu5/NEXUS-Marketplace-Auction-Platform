package com.group04.platform.identity.internal.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.group04.platform.identity.internal.dto.AssignRoleRequest;
import com.group04.platform.identity.internal.repository.*;
import com.group04.platform.platform.security.Access;
import com.group04.platform.platform.security.Actor;
import com.group04.platform.platform.exception.Failure;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AdminAccountServiceTest {
    @Test void delegatedRoleManagerCannotRemoveTheLastActiveAdmin() {
        var repository = mock(AdminAccountRepository.class);
        var users = mock(UserRepository.class);
        var sessions = mock(AuthSessionRepository.class);
        var audit = mock(AccountAuditRepository.class);
        var access = mock(Access.class);
        var validator = mock(RequestValidator.class);
        UUID actor = UUID.randomUUID(), target = UUID.randomUUID();
        when(access.require("USER.ASSIGN_ROLE")).thenReturn(new Actor(actor, UUID.randomUUID()));
        when(users.roleCode(target)).thenReturn("ADMIN");
        when(repository.lastActiveManager(target)).thenReturn(true);
        var service = new AdminAccountService(repository, users, sessions, audit, access, validator);
        assertThatThrownBy(() -> service.assign(target, new AssignRoleRequest("BUYER")))
            .isInstanceOfSatisfying(Failure.class, failure -> {
                org.assertj.core.api.Assertions.assertThat(failure.status).isEqualTo(409);
                org.assertj.core.api.Assertions.assertThat(failure.code).isEqualTo("LAST_ADMIN_REQUIRED");
            });
        verify(users, never()).setRole(any(), any());
        verifyNoInteractions(sessions, audit);
    }
}
