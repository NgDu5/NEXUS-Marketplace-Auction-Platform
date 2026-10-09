package com.group04.platform;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ArchitectureTest {
    @Test
    void modulesHaveNoCyclesOrAccessToOtherModulesInternals() {
        ApplicationModules.of(PlatformApplication.class).verify();
    }
}
