package com.group04.platform.projects.internal.application;

import com.group04.platform.projects.ProjectView;
import com.group04.platform.projects.Projects;
import com.group04.platform.projects.internal.domain.Project;
import com.group04.platform.projects.internal.infrastructure.ProjectRepository;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProjectService implements Projects {
    private final ProjectRepository repository;
    public ProjectService(ProjectRepository repository) { this.repository = repository; }

    public List<ProjectView> list(int page, int size) {
        if (page < 0 || size < 1 || size > 100) throw new IllegalArgumentException("Invalid pagination");
        return repository.findAll(PageRequest.of(page, size, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id"))))
                .map(ProjectService::view).getContent();
    }
    public long count() { return repository.count(); }

    public ProjectView find(UUID id) { return view(required(id)); }

    @Transactional
    public ProjectView create(String name) { return view(repository.saveAndFlush(new Project(name))); }

    @Transactional
    public ProjectView update(UUID id, String name, Project.Status status, long version) {
        Project project = required(id);
        if (project.getVersion() != version) throw new OptimisticLockingFailureException("Project has changed");
        project.update(name, status);
        return view(repository.saveAndFlush(project));
    }

    private Project required(UUID id) {
        return repository.findById(id).orElseThrow(() -> new NoSuchElementException("Project not found"));
    }

    private static ProjectView view(Project p) {
        return new ProjectView(p.getId(), p.getName(), p.getStatus().name(), p.getVersion(), p.getCreatedAt());
    }
}
