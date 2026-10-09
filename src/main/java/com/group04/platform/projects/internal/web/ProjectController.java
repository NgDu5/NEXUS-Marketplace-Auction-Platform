package com.group04.platform.projects.internal.web;

import com.group04.platform.projects.ProjectView;
import com.group04.platform.projects.internal.application.ProjectService;
import com.group04.platform.projects.internal.domain.Project;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/projects")
@Validated
public class ProjectController {
    private final ProjectService service;
    public ProjectController(ProjectService service) { this.service = service; }

    @GetMapping
    public List<ProjectView> list(@RequestParam(defaultValue = "0") @Min(0) int page,
                                  @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return service.list(page, size);
    }

    @GetMapping("/{id}")
    public ProjectView find(@PathVariable UUID id) { return service.find(id); }

    @PostMapping
    public ResponseEntity<ProjectView> create(@Valid @RequestBody CreateProject request) {
        ProjectView project = service.create(request.name());
        return ResponseEntity.created(URI.create("/api/v1/projects/" + project.id())).body(project);
    }

    @PutMapping("/{id}")
    public ProjectView update(@PathVariable UUID id, @Valid @RequestBody UpdateProject request) {
        return service.update(id, request.name(), request.status(), request.version());
    }

    public record CreateProject(@NotBlank @Size(max = 120) String name) {}
    public record UpdateProject(@NotBlank @Size(max = 120) String name,
                                @NotNull Project.Status status, @PositiveOrZero long version) {}
}
