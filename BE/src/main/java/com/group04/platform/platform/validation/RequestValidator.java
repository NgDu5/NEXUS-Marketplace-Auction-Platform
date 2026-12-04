package com.group04.platform.platform.validation;

import com.group04.platform.platform.Failure;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Path;
import jakarta.validation.Validator;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class RequestValidator {
    private final Validator validator;

    RequestValidator(Validator validator) { this.validator = validator; }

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
