package com.group04.platform.projects.internal.infrastructure;

import com.group04.platform.projects.internal.domain.Project;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, UUID> {}
