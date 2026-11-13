package com.group04.platform.platform.web;

import com.group04.platform.platform.Failure;
import com.group04.platform.platform.validation.RequestValidator;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import java.time.DateTimeException;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
class ApiExceptionHandler {
    @ExceptionHandler(Failure.class) ProblemDetail business(Failure e) { return problem(e.status, e.code, e.getMessage()); }

    @ExceptionHandler(ServletRequestBindingException.class) ProblemDetail binding(Exception e) { return problem(400, "MISSING_REQUEST_FIELD", "Thiếu trường hoặc header bắt buộc."); }

    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class) ProblemDetail tooLarge(Exception e) { return problem(413, "FILE_TOO_LARGE", "Tệp quá lớn (tối đa 2 MB)."); }

    @ExceptionHandler(org.springframework.web.multipart.MultipartException.class) ProblemDetail multipart(Exception e) { return problem(422, "VALIDATION_ERROR", "Yêu cầu tải tệp không hợp lệ."); }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class) ProblemDetail typed(Exception e) { return problem(422, "VALIDATION_ERROR", "Định danh hoặc tham số không hợp lệ."); }

    @ExceptionHandler(MethodArgumentNotValidException.class) ProblemDetail invalidBody(MethodArgumentNotValidException e) {
        FieldError first = e.getBindingResult().getFieldErrors().stream().findFirst().orElse(null);
        return problem(422, "VALIDATION_ERROR", first == null ? "Dữ liệu không hợp lệ." : RequestValidator.phrase(String.valueOf(first.getDefaultMessage()), first.getField()));
    }

    @ExceptionHandler(HandlerMethodValidationException.class) ProblemDetail invalidParameter(HandlerMethodValidationException e) { return problem(422, "VALIDATION_ERROR", "Định danh hoặc tham số không hợp lệ."); }

    @ExceptionHandler(ConstraintViolationException.class) ProblemDetail violations(ConstraintViolationException e) {
        ConstraintViolation<?> first = e.getConstraintViolations().stream().findFirst().orElse(null);
        return problem(422, "VALIDATION_ERROR", first == null ? "Dữ liệu không hợp lệ." : RequestValidator.phrase(first.getMessage(), first.getPropertyPath().toString()));
    }

    @ExceptionHandler({IllegalArgumentException.class, DateTimeException.class, HttpMessageNotReadableException.class})
    ProblemDetail invalid(Exception e) { return problem(422, "VALIDATION_ERROR", "Dữ liệu không hợp lệ."); }

    @ExceptionHandler({DataAccessException.class, TransactionSystemException.class}) ProblemDetail database(Exception e) {
        String s = e.toString();
        for (Throwable t = e.getCause(); t != null; t = t.getCause()) s += " " + t.getMessage();
        if (s.contains("Idempotency") || s.contains("idempotency")) return problem(409, "IDEMPOTENCY_CONFLICT", "Khóa thao tác đã dùng với dữ liệu khác.");
        if (s.contains("Seller or listing unavailable")) return problem(409, "AUCTION_SELLER_UNAVAILABLE", "Phiên tạm ngừng nhận lượt đặt vì người bán hoặc sản phẩm không còn đủ điều kiện giao dịch.");
        if (s.contains("Refund exceeds captured amount")) return problem(409, "REFUND_EXCEEDS_CAPTURE", "Số tiền hoàn vượt quá số tiền đã thu.");
        if (s.contains("Bid below minimum")) return problem(409, "BID_TOO_LOW", "Giá đặt thấp hơn mức tối thiểu. Vui lòng tải lại phiên.");
        if (s.contains("Bidding suspended")) return problem(403, "BID_SUSPENDED", "Bạn đang bị tạm khóa đặt giá mới.");
        if (s.contains("Consecutive bid by the leader")) return problem(409, "BID_CONSECUTIVE", "Bạn đang dẫn đầu phiên này nên chưa thể đặt giá tiếp. Hãy chờ có người khác đặt giá.");
        if (s.contains("not accepting bids")) return problem(409, "AUCTION_CLOSED", "Phiên đã đóng hoặc chưa bắt đầu.");
        if (s.contains("Must retain an active administrator")) return problem(409, "LAST_ADMIN", "Phải giữ ít nhất một Admin có quyền quản trị.");
        Throwable root = e;
        while (root.getCause() != null) root = root.getCause();
        String first = String.valueOf(root.getMessage()).lines().findFirst().orElse("");
        LoggerFactory.getLogger(getClass()).warn("Unclassified database conflict ({}): {}", root.getClass().getSimpleName(), first.length() > 300 ? first.substring(0, 300) : first);
        return problem(409, "CONFLICT", "Dữ liệu hoặc trạng thái đã thay đổi; hãy tải lại rồi thử lại.");
    }

    @ExceptionHandler(Exception.class) ProblemDetail unexpected(Exception e) {
        LoggerFactory.getLogger(getClass()).error("API failed", e);
        return problem(500, "INTERNAL_ERROR", "Không thể xử lý. Vui lòng cung cấp mã yêu cầu cho hỗ trợ.");
    }

    private ProblemDetail problem(int status, String code, String message) {
        var p = ProblemDetail.forStatusAndDetail(HttpStatusCode.valueOf(status), message);
        p.setProperty("code", code);
        p.setProperty("requestId", MDC.get("requestId"));
        return p;
    }
}
