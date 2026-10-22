package com.group04.platform;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.stereotype.Controller;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

class ArchitectureTest {
    private static final String[] SQL = {"org.springframework.jdbc..", "java.sql..", "javax.sql.."};
    private static JavaClasses production;

    @BeforeAll static void importProduction() {
        production = new ClassFileImporter().withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
            .importPackages("com.group04.platform");
    }

    @Test void modulesFollowSrsBoundaries() {
        var modules = ApplicationModules.of(PlatformApplication.class);
        modules.verify();
        for (var name : new String[]{"identity", "catalog", "commerce", "auction", "fulfillment", "notification", "platform"}) {
            assertThat(modules.getModuleByName(name)).as("SRS module %s", name).isPresent();
        }
        assertThat(modules.getModuleByName("projects")).isEmpty();
        assertThat(modules.getModuleByName("reporting")).isEmpty();
    }

    /** A module's implementation lives in internal/{controller,service,repository,dto,model,adapter}; the former web/application/domain/infrastructure names are gone. */
    @Test void moduleInternalsUseTheAgreedLayerPackages() {
        classes().that().resideInAPackage("..internal..")
            .should().resideInAnyPackage("..internal.controller..", "..internal.service..", "..internal.repository..",
                "..internal.dto..", "..internal.model..", "..internal.adapter..")
            .as("module internals sit in internal/{controller,service,repository,dto,model,adapter}")
            .check(production);
    }

    @Test void layerClassesCarryTheirLayerName() {
        classes().that().areAnnotatedWith(RestController.class).or().areAnnotatedWith(Controller.class)
            .should().haveSimpleNameEndingWith("Controller").andShould().resideInAPackage("..internal.controller..")
            .check(production);
        classes().that().areAnnotatedWith(Service.class)
            .should().haveSimpleNameEndingWith("Service").andShould().resideInAPackage("..internal.service..")
            .check(production);
        classes().that().areAnnotatedWith(Repository.class)
            .should().haveSimpleNameEndingWith("Repository")
            .check(production);
        classes().that().resideInAPackage("..internal.repository..").and().areTopLevelClasses()
            .should().haveSimpleNameEndingWith("Repository").andShould().beAnnotatedWith(Repository.class)
            .check(production);
        classes().that().resideInAPackage("..internal.controller..").and().areTopLevelClasses()
            .should().haveSimpleNameEndingWith("Controller")
            .check(production);
    }

    @Test void controllersOnlyRouteHttpAndNeverReachRepositoriesOrJdbc() {
        noClasses().that().resideInAPackage("..internal.controller..")
            .should().dependOnClassesThat().resideInAnyPackage("..internal.repository..", "..jdbc..")
            .orShould().dependOnClassesThat().resideInAnyPackage(SQL)
            .check(production);
    }

    @Test void servicesCarryUseCasesAndNeverTouchJdbc() {
        noClasses().that().resideInAPackage("..internal.service..")
            .should().dependOnClassesThat().resideInAnyPackage(SQL)
            .orShould().dependOnClassesThat().resideInAnyPackage("..platform.jdbc..", "..internal.controller..")
            .check(production);
    }

    @Test void repositoriesOnlyPersistAndNeverDecideUseCasePermissionsOrCallUp() {
        noClasses().that().resideInAPackage("..internal.repository..")
            .should().dependOnClassesThat().resideInAnyPackage("..internal.service..", "..internal.controller..")
            .orShould().dependOnClassesThat().haveFullyQualifiedName("com.group04.platform.platform.security.Access")
            .orShould().dependOnClassesThat().haveFullyQualifiedName("com.group04.platform.platform.security.Actor")
            .check(production);
    }

    @Test void dtosAreTransportOnly() {
        noClasses().that().resideInAPackage("..internal.dto..")
            .should().dependOnClassesThat().resideInAnyPackage("..internal.service..", "..internal.repository..", "..internal.controller..")
            .orShould().dependOnClassesThat().resideInAnyPackage(SQL)
            .check(production);
    }

    @Test void onlyServicesMayStartOrCheckAuthorisation() {
        noClasses().that().resideInAnyPackage("..internal.controller..", "..internal.dto..")
            .should().dependOnClassesThat().haveFullyQualifiedName("com.group04.platform.platform.security.Access")
            .check(production);
    }

    @Test void otherModulesNeverImportIdentityInternals() {
        noClasses().that().resideOutsideOfPackage("com.group04.platform.identity..")
            .should().dependOnClassesThat().resideInAPackage("com.group04.platform.identity.internal..")
            .check(production);
    }
}
