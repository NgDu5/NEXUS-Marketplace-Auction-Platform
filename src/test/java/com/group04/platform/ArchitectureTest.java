package com.group04.platform;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import static org.assertj.core.api.Assertions.assertThat;

class ArchitectureTest {
    @Test void modulesFollowSrsBoundaries() {
        var modules = ApplicationModules.of(PlatformApplication.class);
        modules.verify();
        for (var name : new String[]{"identity", "catalog", "commerce", "auction", "fulfillment", "notification", "platform"}) {
            assertThat(modules.getModuleByName(name)).as("SRS module %s", name).isPresent();
        }
        assertThat(modules.getModuleByName("projects")).isEmpty();
        assertThat(modules.getModuleByName("reporting")).isEmpty();
    }
}
