package com.group04.platform.platform.exception;

import com.group04.platform.platform.exception.Failure;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class ApiFailureTest {
    @Test void preservesBusinessStatusAndStableCode() {
        var p = new ApiExceptionHandler().businessFailure(new Failure(403, "PERMISSION_DENIED", "Denied"));
        assertThat(p.getStatus()).isEqualTo(403);
        assertThat(p.getProperties()).containsEntry("code", "PERMISSION_DENIED");
        assertThat(p.getDetail()).isEqualTo("Denied");
    }
    @Test void distinguishesInvalidInputFromBusinessConflict() {
        assertThat(Failure.invalid("Invalid").status).isEqualTo(422);
        assertThat(Failure.conflict("REPLAY_CONFLICT", "Conflict").code).isEqualTo("REPLAY_CONFLICT");
        assertThat(Failure.missing().status).isEqualTo(404);
    }
}
