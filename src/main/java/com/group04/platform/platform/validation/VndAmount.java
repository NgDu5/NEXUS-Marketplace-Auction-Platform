package com.group04.platform.platform.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = VndAmount.Check.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface VndAmount {
    String message() default Messages.VND_AMOUNT;
    long max() default Vnd.MAX;
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    class Check implements ConstraintValidator<VndAmount, String> {
        private long max = Vnd.MAX;

        @Override public void initialize(VndAmount annotation) { this.max = annotation.max(); }

        @Override public boolean isValid(String value, ConstraintValidatorContext context) {
            if (value == null || Vnd.isValid(value, max)) return true;
            if (max != Vnd.MAX) {
                context.disableDefaultConstraintViolation();
                context.buildConstraintViolationWithTemplate(
                    "Số tiền phải là chuỗi số nguyên từ 1.000 đến " + String.format(java.util.Locale.GERMANY, "%,d", max) + " VNĐ.")
                    .addConstraintViolation();
            }
            return false;
        }
    }
}
