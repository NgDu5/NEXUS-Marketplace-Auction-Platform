package com.group04.platform.platform.validation;

/**
 * Validation messages of the public API (Vietnamese, shown to users). The two "token" messages are completed with the failing
 * field name by {@link RequestValidator}: REQUIRED → "Thiếu hoặc sai trường title", WHOLE_NUMBER → "Số nguyên không hợp lệ: delta".
 */
public final class Messages {
    public static final String REQUIRED = "Thiếu hoặc sai trường";
    public static final String WHOLE_NUMBER = "Số nguyên không hợp lệ";
    public static final String ID = "Định danh không hợp lệ.";
    public static final String VND_AMOUNT = "Số tiền phải là chuỗi số nguyên từ 1.000 đến 100.000.000 VNĐ.";
    public static final String VN_PHONE = "Số điện thoại Việt Nam chưa hợp lệ.";
    /** Regex for a UUID written as text (use with {@code @Pattern(regexp = Messages.UUID_TEXT, message = Messages.ID)}). */
    public static final String UUID_TEXT = "(?i)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
    /** Regex for a Vietnamese mobile number as the API accepts it. */
    public static final String VN_PHONE_TEXT = "0[0-9]{9}";

    private Messages() {}
}
