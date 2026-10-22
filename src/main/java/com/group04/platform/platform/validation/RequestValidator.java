package com.group04.platform.platform.validation;

import com.group04.platform.platform.exception.Failure;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Path;
import jakarta.validation.Validator;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Bean Validation for request DTOs, turned into the API error contract (422 VALIDATION_ERROR + one message).
 * Services call {@link #check} right AFTER authentication/authorisation, which keeps the long-standing order
 * 401 → 403 → 422 → 409 (a caller without permission never learns how its body was validated).
 * One message is returned: missing/blank fields first, then format problems, each group in field declaration order.
 */
@Component
public class RequestValidator {
    private final Validator validator;

    RequestValidator(Validator validator) { this.validator = validator; }

    /** Validate a DTO (including nested lists annotated with @Valid); throws {@link Failure#invalid}. */
    public void check(Object dto) {
        Set<ConstraintViolation<Object>> violations = validator.validate(dto);
        if (!violations.isEmpty()) throw Failure.invalid(message(dto.getClass(), violations));
    }

    public static String message(Class<?> type, Set<? extends ConstraintViolation<?>> violations) {
        List<String> order = type.isRecord() ? Arrays.stream(type.getRecordComponents()).map(RecordComponent::getName).toList() : List.of();
        var first = violations.stream().min(Comparator
            .comparingInt((ConstraintViolation<?> v) -> isToken(v.getMessage()) ? 0 : 1)
            .thenComparingInt(v -> index(order, v.getPropertyPath()))
            .thenComparing(v -> v.getPropertyPath().toString())).orElseThrow();
        return phrase(first.getMessage(), leaf(first.getPropertyPath()));
    }

    /** Message for one failed field: token messages get the field name appended, full sentences are used as written. */
    public static String phrase(String message, String field) {
        if (Messages.REQUIRED.equals(message)) return message + " " + field;
        if (Messages.WHOLE_NUMBER.equals(message)) return message + ": " + field;
        return message;
    }

    private static boolean isToken(String message) { return Messages.REQUIRED.equals(message) || Messages.WHOLE_NUMBER.equals(message); }

    private static int index(List<String> order, Path path) {
        String head = path.iterator().next().getName();
        int i = order.indexOf(head);
        return i < 0 ? Integer.MAX_VALUE : i;
    }

    private static String leaf(Path path) {
        String last = "";
        for (Path.Node n : path) if (n.getName() != null) last = n.getName();
        return last;
    }
}
