package com.group04.platform.platform.validation;

public final class Messages {
    public static final String REQUIRED = "Thiếu hoặc sai trường";
    public static final String WHOLE_NUMBER = "Số nguyên không hợp lệ";
    public static final String ID = "Định danh không hợp lệ.";
    public static final String VND_AMOUNT = "Số tiền phải là chuỗi số nguyên từ 1.000 đến 100.000.000 VNĐ.";
    public static final String VN_PHONE = "Số điện thoại Việt Nam chưa hợp lệ.";
    public static final String UUID_TEXT = "(?i)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
    public static final String VN_PHONE_TEXT = "0[0-9]{9}";

    private Messages() {}
}
