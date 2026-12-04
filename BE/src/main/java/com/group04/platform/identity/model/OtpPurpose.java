package com.group04.platform.identity.model;

public enum OtpPurpose {
    REGISTER("để xác minh email đăng ký tài khoản Nexus"),
    LOGIN("để hoàn tất đăng nhập Nexus"),
    RESET("để đặt lại mật khẩu Nexus");

    private final String reason;

    OtpPurpose(String reason) { this.reason = reason; }

    public String reason() { return reason; }
}
