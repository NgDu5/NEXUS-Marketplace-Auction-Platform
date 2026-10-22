package com.group04.platform.platform.exception;

/** A deliberate API failure; no credentials or internal SQL details belong in its message. */
public final class Failure extends RuntimeException {
    public final int status;
    public final String code;

    public Failure(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static Failure invalid(String message) {
        return new Failure(422, "VALIDATION_ERROR", message);
    }

    public static Failure conflict(String code, String message) {
        return new Failure(409, code, message);
    }

    public static Failure missing() {
        return new Failure(404, "NOT_FOUND", "Không tìm thấy tài nguyên trong phạm vi của bạn.");
    }

    public static Failure unauthorized(String message) {
        return new Failure(401, "AUTH_REQUIRED", message);
    }

    public static Failure forbidden(String message) {
        return new Failure(403, "PERMISSION_DENIED", message);
    }
}
