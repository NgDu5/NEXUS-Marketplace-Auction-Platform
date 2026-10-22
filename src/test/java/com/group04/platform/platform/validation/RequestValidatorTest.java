package com.group04.platform.platform.validation;

import com.group04.platform.platform.exception.Failure;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RequestValidatorTest {
    record Request(@Required String name) {}
    @Test void rejectsBlankRequiredFieldsWithStructuredFailure() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = new RequestValidator(factory.getValidator());
            assertThatThrownBy(() -> validator.check(new Request(" ")))
                .isInstanceOfSatisfying(Failure.class, f -> {
                    org.assertj.core.api.Assertions.assertThat(f.status).isEqualTo(422);
                    org.assertj.core.api.Assertions.assertThat(f.code).isEqualTo("VALIDATION_ERROR");
                });
            validator.check(new Request("Nexus"));
        }
    }
}
