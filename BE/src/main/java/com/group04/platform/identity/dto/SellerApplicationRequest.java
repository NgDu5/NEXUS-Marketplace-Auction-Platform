package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record SellerApplicationRequest(
    @Required @Pattern(regexp = "INDIVIDUAL|HOUSEHOLD|BUSINESS", message = "Loại hồ sơ chỉ là INDIVIDUAL, HOUSEHOLD hoặc BUSINESS.") String applicantType,
    @Required @Size(min = 2, max = 100, message = "Tên shop cần 2–100 ký tự.") String shopName,
    @Size(max = 200, message = "Tên pháp lý tối đa 200 ký tự.") String legalName,
    @Pattern(regexp = "([0-9]{10}|[0-9]{10}-[0-9]{3})?", message = "Mã số thuế gồm 10 chữ số (hoặc 10 số - 3 số).") String taxCode,
    @Pattern(regexp = "([0-9]{9}|[0-9]{12})?", message = "Số định danh gồm 9 hoặc 12 chữ số.") String identityNumber,
    // the shop's contact and address are entered after approval; left empty, the account's own name and phone are kept on the application
    @Size(max = 100, message = "Tên người liên hệ tối đa 100 ký tự.") String contactName,
    @Pattern(regexp = "(0[0-9]{9})?", message = "Số điện thoại liên hệ gồm 10 chữ số, bắt đầu bằng 0.") String contactPhone,
    @Size(max = 300, message = "Địa chỉ lấy hàng tối đa 300 ký tự.") String pickupAddress,
    @Required @Size(min = 2, max = 100, message = "Tên ngân hàng cần 2–100 ký tự.") String payoutBank,
    @Required @Size(min = 2, max = 100, message = "Tên chủ tài khoản cần 2–100 ký tự.") String payoutAccountName,
    @Required @Pattern(regexp = "[0-9]{6,20}", message = "Số tài khoản nhận tiền gồm 6–20 chữ số.") String payoutAccountNumber,
    @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự.") String note,
    List<Document> documents) {

    /** One photo sent with the application: PAPER (identity card or business registration) or SHOP (the shop or its goods), as base64. */
    public record Document(String kind, String data) {}

    public SellerApplicationRequest {
        applicantType = strip(applicantType); shopName = strip(shopName); legalName = blankToNull(legalName); taxCode = blankToNull(taxCode); identityNumber = blankToNull(identityNumber);
        contactName = blankToNull(contactName); contactPhone = blankToNull(contactPhone); pickupAddress = blankToNull(pickupAddress); payoutBank = strip(payoutBank);
        payoutAccountName = strip(payoutAccountName); payoutAccountNumber = strip(payoutAccountNumber); note = blankToNull(note);
        documents = documents == null ? List.of() : List.copyOf(documents);
    }

    private static String blankToNull(String value) { return value == null || value.isBlank() ? null : value.strip(); }
}
