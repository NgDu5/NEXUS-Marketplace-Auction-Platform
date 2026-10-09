package com.group04.platform.projects.internal.domain;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class ProjectTest {
    @Test void rejectsBlankNames() {
        assertThatThrownBy(() -> new Project("   ")).isInstanceOf(IllegalArgumentException.class);
    }
    @Test void normalizesNamesAndSupportsArchival() {
        Project project = new Project("  Launch  ");
        assertThat(project.getName()).isEqualTo("Launch");
        project.update("Release", Project.Status.ARCHIVED);
        assertThat(project.getStatus()).isEqualTo(Project.Status.ARCHIVED);
    }
}
