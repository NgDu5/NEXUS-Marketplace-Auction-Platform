package com.group04.platform.payments.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Closing an UNKNOWN VNPAY refund by hand: what was decided, and the written evidence it rests on. */
public record ManualClosureRequest(
    @Required @Pattern(regexp = "SUCCEEDED|FAILED", message = "Kết quả đóng thủ công chỉ là đã hoàn hoặc không hoàn.") String outcome,
    @Required @Pattern(regexp = "VNPAY_PORTAL|VNPAY_SUPPORT|BANK_STATEMENT", message = "Loại bằng chứng không hợp lệ.") String evidenceKind,
    @Required @Size(min = 6, max = 200, message = "Mã tham chiếu bằng chứng cần từ 6 đến 200 ký tự.") String evidenceRef,
    @Required @Size(min = 20, max = 2000, message = "Ghi chú cần từ 20 đến 2000 ký tự: nêu rõ bạn đã xem gì, ở đâu, khi nào.") String note) {
    public ManualClosureRequest {
        outcome = strip(outcome);
        evidenceKind = strip(evidenceKind);
        evidenceRef = strip(evidenceRef);
        note = strip(note);
    }
}
