package com.group04.platform.identity.internal.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;

/**
 * Self-registration. `accountType` is BUYER (default) or SELLER and nothing else is accepted from a caller: ADMIN and SUPPORT accounts are created by administrators. A SELLER sign-up
 * carries its application and stays unapproved (profile and application only) until staff approve it. Format failures share one message on purpose: it does not say which field was wrong.
 */
public record RegisterRequest(
    @Required @Pattern(regexp = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+", message = RegisterRequest.FORMAT) String email,
    @Required @Size(min = 12, max = 64, message = RegisterRequest.FORMAT) String password,
    @Required String fullName,
    @Required @Pattern(regexp = "0[0-9]{9}", message = RegisterRequest.FORMAT) String phone,
    String deliveryAddress,
    @Pattern(regexp = "BUYER|SELLER", message = "Loại tài khoản chỉ là BUYER hoặc SELLER.") String accountType,
    SellerApplicationRequest application) {

    static final String FORMAT = "Email, số điện thoại hoặc mật khẩu (12–64 ký tự, tối đa 72 byte UTF-8) chưa hợp lệ.";

    public RegisterRequest {
        email = strip(email); password = strip(password); fullName = strip(fullName); phone = strip(phone); accountType = strip(accountType);
    }

    /** bcrypt only reads the first 72 bytes. */
    @AssertTrue(message = FORMAT)
    boolean isPasswordWithinBcryptLimit() { return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72; }
}
