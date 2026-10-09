package com.group04.platform.projects.internal.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "project", schema = "projects")
public class Project {
    @Id private UUID id;
    @Column(nullable = false, length = 120) private String name;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20) private Status status;
    @Version private long version;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;

    protected Project() {}

    public Project(String name) {
        this.id = UUID.randomUUID();
        this.name = normalize(name);
        this.status = Status.ACTIVE;
        this.createdAt = Instant.now();
    }

    public void update(String name, Status status) {
        this.name = normalize(name);
        this.status = java.util.Objects.requireNonNull(status);
    }

    private static String normalize(String value) {
        if (value == null || value.isBlank() || value.strip().length() > 120) {
            throw new IllegalArgumentException("Project name must contain 1 to 120 characters");
        }
        return value.strip();
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public Status getStatus() { return status; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public enum Status { ACTIVE, COMPLETED, ARCHIVED }
}
