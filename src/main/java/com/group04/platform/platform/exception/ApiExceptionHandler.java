package com.group04.platform.platform.exception;

import jakarta.validation.ConstraintViolationException;
import com.group04.platform.platform.exception.Failure;
import java.util.NoSuchElementException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
class ApiExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(Failure.class)
    ProblemDetail businessFailure(Failure failure) {
        ProblemDetail detail = problem(HttpStatus.valueOf(failure.status), failure.getMessage());
        detail.setProperty("code", failure.code);
        return detail;
    }

    @ExceptionHandler(NoSuchElementException.class)
    ProblemDetail notFound() { return problem(HttpStatus.NOT_FOUND, "Không tìm thấy dữ liệu."); }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail integrityConflict() {
        ProblemDetail detail = problem(HttpStatus.CONFLICT, "Dữ liệu đã tồn tại hoặc xung đột ràng buộc.");
        detail.setProperty("code", "DATA_CONFLICT");
        return detail;
    }

    @ExceptionHandler({IllegalArgumentException.class, MethodArgumentNotValidException.class,
        ConstraintViolationException.class, HttpMessageNotReadableException.class,
        MethodArgumentTypeMismatchException.class, HandlerMethodValidationException.class})
    ProblemDetail invalid() { return problem(HttpStatus.BAD_REQUEST, "Dữ liệu yêu cầu không hợp lệ."); }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail conflict() { return problem(HttpStatus.CONFLICT, "Dữ liệu đã thay đổi. Vui lòng tải lại và thử lại."); }

    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception exception) {
        if (exception instanceof org.springframework.web.ErrorResponse response
                && response.getStatusCode().is4xxClientError()) {
            return response.getBody();
        }
        log.error("Unhandled API failure", exception);
        return problem(HttpStatus.INTERNAL_SERVER_ERROR, "Có lỗi hệ thống. Vui lòng thử lại sau.");
    }

    private ProblemDetail problem(HttpStatus status, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("requestId", MDC.get("requestId"));
        return problem;
    }
}
