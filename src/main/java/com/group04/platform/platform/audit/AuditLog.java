package com.group04.platform.platform.audit;

import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class AuditLog {
    private final AuditRepository repository;

    AuditLog(AuditRepository repository) { this.repository = repository; }

    public void record(String eventKey, UUID actor, String action, String details) { record(eventKey, actor, action, details, AuditRef.none()); }

    public void record(String eventKey, UUID actor, String action, String details, AuditRef ref) { repository.insert(eventKey, actor, action, details, ref); }
}
