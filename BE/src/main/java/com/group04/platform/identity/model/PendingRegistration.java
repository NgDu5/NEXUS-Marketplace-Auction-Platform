package com.group04.platform.identity.model;

import com.group04.platform.identity.dto.SellerApplicationRequest;

/** A validated sign-up waiting for its e-mail to be proven. The password is already hashed; nothing here is an account until the code is accepted. */
public record PendingRegistration(String email, String fullName, String phone, String passwordHash, String accountType, SellerApplicationRequest application) {
    public boolean seller() { return "SELLER".equals(accountType); }
}
