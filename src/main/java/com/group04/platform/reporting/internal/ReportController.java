package com.group04.platform.reporting.internal;

import com.group04.platform.projects.Projects;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ReportController {
    private final Projects projects;
    ReportController(Projects projects) { this.projects = projects; }

    @GetMapping("/api/v1/reports/summary")
    Summary summary() { return new Summary(projects.count()); }

    record Summary(long totalProjects) {}
}
