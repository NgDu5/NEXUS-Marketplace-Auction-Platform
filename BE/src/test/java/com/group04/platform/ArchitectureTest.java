package com.group04.platform;

import static org.assertj.core.api.Assertions.assertThat;

import com.tngtech.archunit.base.DescribedPredicate;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchRule;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.modulith.core.ApplicationModules;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

class ArchitectureTest {
  private static final String BASE = "com.group04.platform";
  private static final Path SOURCE_ROOT = Path.of("src/main/java/com/group04/platform");
  private static final Set<String> LAYERS = Set.of("controller", "dto", "model", "repository", "service");
  private static final Set<String> BUSINESS_MODULES = Set.of("aftersales", "auctions", "catalog", "fulfillment", "identity", "inventory", "media", "notifications", "orders", "payments", "reputation");
  private static final String SHARED = BASE + ".platform";

  private static final JavaClasses CLASSES = new ClassFileImporter().withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS).importPackages(BASE);

  private static boolean isBusiness(JavaClass c) { return module(c.getPackageName()) != null; }

  private static String module(String packageName) {
    if (!packageName.startsWith(BASE + ".")) return null;
    String first = packageName.substring(BASE.length() + 1).split("\\.")[0];
    return BUSINESS_MODULES.contains(first) ? first : null;
  }

  private static String layer(String packageName) {
    String m = module(packageName);
    if (m == null) return null;
    String rest = packageName.substring((BASE + "." + m).length());
    return rest.isEmpty() ? null : rest.substring(1).split("\\.")[0];
  }

  private static DescribedPredicate<JavaClass> inLayer(String name) {
    return DescribedPredicate.describe("in a business " + name + " package", (c) -> name.equals(layer(c.getPackageName())));
  }

  private static DescribedPredicate<JavaClass> businessModule() { return DescribedPredicate.describe("in a business module", ArchitectureTest::isBusiness); }

  @Test void moduleBoundaries() { ApplicationModules.of(PlatformApplication.class).verify(); }

  @Test void everyBusinessModuleExistsAndNothingNewHidesAsAModule() throws IOException {
    try (Stream<Path> dirs = Files.list(SOURCE_ROOT)) {
      List<String> found = dirs.filter(Files::isDirectory).map((p) -> p.getFileName().toString()).filter((n) -> !n.equals("platform")).sorted().toList();
      assertThat(found).as("top-level packages of the application (a new business module must be added to this test on purpose)").containsExactlyInAnyOrderElementsOf(BUSINESS_MODULES);
    }
  }

  @Test void everyBusinessModuleHasExactlyTheFiveLayerPackagesAndNothingElse() throws IOException {
    assertThat(structureProblems(SOURCE_ROOT, BUSINESS_MODULES)).isEmpty();
  }

  private static List<String> structureProblems(Path sourceRoot, Set<String> modules) throws IOException {
    var problems = new ArrayList<String>();
    for (String module : modules) {
      Path root = sourceRoot.resolve(module);
      var directories = new java.util.TreeSet<String>();
      try (Stream<Path> entries = Files.list(root)) {
        for (Path entry : entries.toList()) {
          String name = entry.getFileName().toString();
          if (Files.isDirectory(entry)) directories.add(name);
          else if (!name.equals("package-info.java")) problems.add(module + "/" + name + " sits in the module root (only package-info/module metadata may)");
        }
      }
      if (!directories.equals(new java.util.TreeSet<>(LAYERS))) problems.add(module + " has packages " + directories + " but must have exactly " + new java.util.TreeSet<>(LAYERS));
      for (String layer : LAYERS) {
        Path dir = root.resolve(layer);
        if (!Files.isDirectory(dir)) continue;
        try (Stream<Path> entries = Files.list(dir)) {
          List<Path> inside = entries.toList();
          long sources = inside.stream().filter((e) -> Files.isRegularFile(e) && e.getFileName().toString().endsWith(".java") && !e.getFileName().toString().equals("package-info.java")).count();
          if (sources == 0) problems.add(module + "/" + layer + " has no Java type (an empty or placeholder package does not count)");
          for (Path entry : inside) {
            if (Files.isDirectory(entry)) problems.add(module + "/" + layer + "/" + entry.getFileName() + " is a nested package");
            else if (!entry.getFileName().toString().endsWith(".java")) problems.add(module + "/" + layer + "/" + entry.getFileName() + " is not a Java source (placeholder?)");
          }
        }
      }
    }
    return problems;
  }

  @Test void theExactlyFiveCheckCatchesEveryKindOfBrokenModule() throws IOException {
    Path tmp = Files.createTempDirectory("arch-negative");
    try {
      for (String layer : LAYERS) { Files.createDirectories(tmp.resolve("good").resolve(layer)); Files.writeString(tmp.resolve("good").resolve(layer).resolve("T.java"), "class T {}"); }
      assertThat(structureProblems(tmp, Set.of("good"))).as("a complete module passes").isEmpty();
      for (String missing : LAYERS) {
        Path broken = tmp.resolve("missing-" + missing);
        for (String layer : LAYERS) if (!layer.equals(missing)) { Files.createDirectories(broken.resolve(layer)); Files.writeString(broken.resolve(layer).resolve("T.java"), "class T {}"); }
        assertThat(structureProblems(tmp, Set.of("missing-" + missing))).as("missing " + missing).anyMatch((p) -> p.contains("must have exactly"));
      }
      copy(tmp.resolve("good"), tmp.resolve("extra")); Files.createDirectories(tmp.resolve("extra/adapter")); Files.writeString(tmp.resolve("extra/adapter/A.java"), "class A {}");
      assertThat(structureProblems(tmp, Set.of("extra"))).as("an extra package").anyMatch((p) -> p.contains("must have exactly"));
      copy(tmp.resolve("good"), tmp.resolve("empty")); Files.delete(tmp.resolve("empty/model/T.java"));
      assertThat(structureProblems(tmp, Set.of("empty"))).as("an empty package").anyMatch((p) -> p.contains("has no Java type"));
      copy(tmp.resolve("good"), tmp.resolve("keep")); Files.delete(tmp.resolve("keep/model/T.java")); Files.writeString(tmp.resolve("keep/model/.gitkeep"), "");
      assertThat(structureProblems(tmp, Set.of("keep"))).as("a placeholder only").anyMatch((p) -> p.contains("has no Java type") || p.contains("placeholder"));
      copy(tmp.resolve("good"), tmp.resolve("nested")); Files.createDirectories(tmp.resolve("nested/service/feature")); Files.writeString(tmp.resolve("nested/service/feature/F.java"), "class F {}");
      assertThat(structureProblems(tmp, Set.of("nested"))).as("a nested package").anyMatch((p) -> p.contains("nested package"));
      copy(tmp.resolve("good"), tmp.resolve("root")); Files.writeString(tmp.resolve("root/Stray.java"), "class Stray {}");
      assertThat(structureProblems(tmp, Set.of("root"))).as("a class in the module root").anyMatch((p) -> p.contains("module root"));
    } finally {
      try (Stream<Path> walk = Files.walk(tmp)) { for (Path p : walk.sorted(java.util.Comparator.reverseOrder()).toList()) Files.delete(p); }
    }
  }

  private static void copy(Path from, Path to) throws IOException {
    try (Stream<Path> walk = Files.walk(from)) {
      for (Path p : walk.toList()) { Path target = to.resolve(from.relativize(p).toString()); if (Files.isDirectory(p)) Files.createDirectories(target); else Files.copy(p, target); }
    }
  }

  @Test void everyModuleHasACompiledTypeInEachOfTheFivePackages() {
    var missing = new ArrayList<String>();
    for (String module : BUSINESS_MODULES) {
      for (String layer : LAYERS) {
        boolean any = CLASSES.stream().anyMatch((c) -> c.getPackageName().equals(BASE + "." + module + "." + layer) && !c.getSimpleName().equals("package-info"));
        if (!any) missing.add(module + "." + layer);
      }
    }
    assertThat(missing).isEmpty();
  }

  @Test void modelPackagesHoldRealTypesThatRepositoriesAndServicesUse() {
    var problems = new ArrayList<String>();
    for (String module : BUSINESS_MODULES) {
      String modelPackage = BASE + "." + module + ".model";
      var models = CLASSES.stream().filter((c) -> c.getPackageName().equals(modelPackage) && !c.getEnclosingClass().isPresent() && !c.getSimpleName().equals("package-info")).toList();
      boolean usedByOwnLayers = models.stream().anyMatch((m) -> m.getDirectDependenciesToSelf().stream().map((d) -> d.getOriginClass()).anyMatch(
          (o) -> o.getPackageName().equals(BASE + "." + module + ".repository") || o.getPackageName().equals(BASE + "." + module + ".service")));
      if (!usedByOwnLayers) problems.add(module + ": no model type is used by its repository or service");
      for (JavaClass m : models) {
        boolean used = m.getDirectDependenciesToSelf().stream().map((d) -> d.getOriginClass()).anyMatch(
          (o) -> !o.getName().equals(m.getName()) && !o.getName().startsWith(m.getName() + "$") && !o.getSimpleName().equals("package-info"));
        if (!used) problems.add(m.getName() + " is never used by production code (a dead model)");
      }
    }
    assertThat(problems).isEmpty();
  }

  @Test void compiledBusinessClassesLiveExactlyInAModuleLayerPackage() {
    var bad = new ArrayList<String>();
    for (JavaClass c : CLASSES) {
      String name = c.getPackageName();
      if (module(name) == null) continue;
      String rest = name.substring((BASE + "." + module(name)).length());
      boolean exact = rest.length() > 1 && LAYERS.contains(rest.substring(1));
      if (!exact) bad.add(c.getName());
    }
    assertThat(bad).as("business classes outside <module>.{controller,dto,model,repository,service}").isEmpty();
  }

  @Test void noInternalOrAdapterPackagesInsideBusinessModules() {
    var bad = CLASSES.stream().filter(ArchitectureTest::isBusiness).filter((c) -> Pattern.compile("\\.(internal|adapter|impl|support|util|common)(\\.|$)").matcher(c.getPackageName()).find()).map(JavaClass::getName).toList();
    assertThat(bad).isEmpty();
  }

  @Test void controllersGoThroughServicesOnly() {
    ArchRule rule = noClasses().that(inLayer("controller")).should().dependOnClassesThat(inLayer("repository")).orShould().dependOnClassesThat().areAssignableTo(JdbcTemplate.class)
      .as("controllers route HTTP to services and never reach a repository or JDBC");
    rule.check(CLASSES);
  }

  @Test void servicesDoNotDependOnControllers() {
    noClasses().that(inLayer("service")).should().dependOnClassesThat(inLayer("controller")).check(CLASSES);
  }

  @Test void repositoriesDoNotDependOnServicesOrControllers() {
    noClasses().that(inLayer("repository")).should().dependOnClassesThat(inLayer("service")).orShould().dependOnClassesThat(inLayer("controller")).check(CLASSES);
  }

  @Test void dtoAndModelDependOnNoOtherLayer() {
    noClasses().that(inLayer("dto")).or(inLayer("model")).should().dependOnClassesThat(inLayer("service")).orShould().dependOnClassesThat(inLayer("repository")).orShould().dependOnClassesThat(inLayer("controller")).check(CLASSES);
  }

  @Test void aModuleReachesAnotherOnlyThroughItsServiceApiAndModelContract() {
    var bad = new ArrayList<String>();
    for (JavaClass c : CLASSES) {
      String mine = module(c.getPackageName());
      if (mine == null) continue;
      c.getDirectDependenciesFromSelf().forEach((d) -> {
        JavaClass target = d.getTargetClass();
        String theirs = module(target.getPackageName());
        if (theirs == null || theirs.equals(mine)) return;
        String layer = layer(target.getPackageName());
        if (!"service".equals(layer) && !"model".equals(layer)) bad.add(c.getName() + " -> " + target.getName());
      });
    }
    assertThat(bad).as("cross-module dependencies on another module's controller, dto or repository").isEmpty();
  }

  @Test void sharedInfrastructureDependsOnNoBusinessModule() {
    noClasses().that().resideInAPackage(SHARED + "..").should().dependOnClassesThat(businessModule()).as("platform -> business would close a cycle with business -> platform").check(CLASSES);
  }

  @Test void thereAreNoCyclesBetweenModulesAndTheSharedKernel() {
    slices().matching(BASE + ".(*)..").should().beFreeOfCycles().check(CLASSES);
  }

  @Test void modulesDoNotDependOnTheApplicationRoot() {
    noClasses().that(businessModule()).should().dependOnClassesThat().haveFullyQualifiedName(BASE + ".Jobs").orShould().dependOnClassesThat().haveFullyQualifiedName(BASE + ".PlatformApplication").check(CLASSES);
  }

  @Test void noImplBaseOrAbstractLayers() {
    var bad = CLASSES.stream().filter((c) -> !c.isAnonymousClass() && !c.getSimpleName().isEmpty())
      .filter((c) -> c.getSimpleName().endsWith("Impl") || c.getSimpleName().startsWith("Base") || c.getSimpleName().startsWith("Abstract")).map(JavaClass::getName).toList();
    assertThat(bad).isEmpty();
  }

  @Test void interfacesAreOnlyExternalSystemSeamsInPlatformIntegration() {
    var bad = CLASSES.stream().filter((c) -> c.isInterface() && !c.isAnnotation() && !c.getSimpleName().equals("package-info")).filter((c) -> !c.getPackageName().startsWith(SHARED + ".integration.")).map(JavaClass::getName).toList();
    assertThat(bad).as("interfaces outside platform.integration").isEmpty();
    var empty = CLASSES.stream().filter((c) -> c.isInterface() && c.getPackageName().startsWith(SHARED + ".integration.")).filter((c) -> c.getAllSubclasses().isEmpty()).map(JavaClass::getName).toList();
    assertThat(empty).as("a port without any implementation is an unnecessary layer").isEmpty();
  }

  @Test void integrationAdaptersKnowNoBusinessModule() {
    String[] business = BUSINESS_MODULES.stream().map((m) -> BASE + "." + m + "..").toArray(String[]::new);
    noClasses().that().resideInAPackage(SHARED + ".integration..").should().dependOnClassesThat().resideInAnyPackage(business).check(CLASSES);
  }

  @Test void onlyRepositoriesAndPlatformPersistenceUseJdbcTemplate() {
    var allowed = List.of(SHARED + ".jdbc", SHARED + ".audit", SHARED + ".auth", SHARED + ".idempotency");
    var bad = new ArrayList<String>();
    for (JavaClass c : CLASSES) {
      if (c.isInterface()) continue;
      boolean usesJdbc = c.getDirectDependenciesFromSelf().stream().anyMatch((d) -> d.getTargetClass().isAssignableTo(JdbcTemplate.class));
      if (!usesJdbc) continue;
      boolean ok = "repository".equals(layer(c.getPackageName())) || allowed.stream().anyMatch((p) -> c.getPackageName().startsWith(p)) || c.getSimpleName().equals("Jobs") || c.getSimpleName().endsWith("Configuration");
      if (!ok) bad.add(c.getName());
    }
    assertThat(bad).as("classes using JdbcTemplate outside a repository").isEmpty();
  }

  @Test void dtoPackagesHoldOnlyRecordsAndTheirHolders() {
    var holders = new java.util.HashSet<String>();
    for (JavaClass c : CLASSES) c.getEnclosingClass().ifPresent((e) -> holders.add(e.getName()));
    var bad = new ArrayList<String>();
    for (JavaClass c : CLASSES) {
      if (!"dto".equals(layer(c.getPackageName())) || c.getEnclosingClass().isPresent()) continue;
      boolean holder = c.getModifiers().contains(com.tngtech.archunit.core.domain.JavaModifier.FINAL) && holders.contains(c.getName());
      if (!(c.isRecord() || c.isEnum() || holder)) bad.add(c.getName());
    }
    assertThat(bad).as("dto types are records, enums or a final holder of records").isEmpty();
  }

  @Test void modelPackagesHoldPlainValuesWithoutSpringStereotypes() {
    classes().that(inLayer("model")).should().notBeAnnotatedWith(org.springframework.stereotype.Component.class).andShould().notBeAnnotatedWith(org.springframework.stereotype.Service.class)
      .andShould().notBeAnnotatedWith(org.springframework.stereotype.Repository.class).andShould().notBeAnnotatedWith(org.springframework.web.bind.annotation.RestController.class).check(CLASSES);
  }

  @Test void namingMatchesTheLayer() {
    classes().that(inLayer("repository")).and().areTopLevelClasses().should().haveSimpleNameEndingWith("Repository").check(CLASSES);
    classes().that(inLayer("controller")).and().areTopLevelClasses().should().haveSimpleNameEndingWith("Controller").andShould().beAnnotatedWith(org.springframework.web.bind.annotation.RestController.class).check(CLASSES);
    classes().that().haveSimpleNameEndingWith("Controller").and().areTopLevelClasses().should(new com.tngtech.archunit.lang.ArchCondition<JavaClass>("live in a business controller package") {
      @Override public void check(JavaClass c, com.tngtech.archunit.lang.ConditionEvents events) {
        if (!"controller".equals(layer(c.getPackageName()))) events.add(com.tngtech.archunit.lang.SimpleConditionEvent.violated(c, c.getName() + " is a controller outside a controller package"));
      }
    }).check(CLASSES);
  }

  @Test void thereAreControllersServicesAndRepositoriesToCheck() {
    assertThat(CLASSES.stream().filter((c) -> "controller".equals(layer(c.getPackageName()))).count()).isGreaterThan(10);
    assertThat(CLASSES.stream().filter((c) -> "service".equals(layer(c.getPackageName()))).count()).isGreaterThan(10);
    assertThat(CLASSES.stream().filter((c) -> "repository".equals(layer(c.getPackageName()))).count()).isGreaterThan(10);
  }
}
