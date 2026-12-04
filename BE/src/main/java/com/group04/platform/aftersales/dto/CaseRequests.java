package com.group04.platform.aftersales.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class CaseRequests {
    private CaseRequests() {}

    private static final String TEXT = "Nội dung cần 5–2000 ký tự.";

    public record Complaint(
        @Required @Pattern(regexp = "DAMAGED|NOT_AS_DESCRIBED|MISSING_ITEM|NOT_RECEIVED|OTHER", message = "Loại khiếu nại không hợp lệ.") String kind,
        @Required @Size(min = 5, max = 2000, message = TEXT) String description,
        @Size(max = 5, message = "Tối đa 5 ảnh bằng chứng.") List<@Pattern(regexp = "(/assets/|/api/v1/media/|https://).{3,500}", message = "Ảnh bằng chứng dùng ảnh đã tải lên.") String> evidence) {
        public Complaint {
            kind = strip(kind); description = strip(description); evidence = evidence == null ? List.of() : evidence.stream().map(String::strip).toList();
        }
    }

    /** A request to cancel a paid order. Photos are optional (the order is cancelled before it ships, so there is often nothing to show) but a buyer may attach up to five uploaded ones as evidence. */
    public record CancelRequest(@Required @Size(min = 5, max = 2000, message = TEXT) String reason,
        @Size(max = 5, message = "Tối đa 5 ảnh bằng chứng.") List<@Pattern(regexp = "(/assets/|/api/v1/media/|https://).{3,500}", message = "Ảnh bằng chứng dùng ảnh đã tải lên.") String> evidence) {
        public CancelRequest { reason = strip(reason); evidence = evidence == null ? List.of() : evidence.stream().map(String::strip).toList(); }
    }

    public record Statement(@Required @Size(min = 5, max = 2000, message = TEXT) String text,
                            @Size(max = 5, message = "Tối đa 5 ảnh bằng chứng.") List<@Pattern(regexp = "/api/v1/media/.{3,100}", message = "Ảnh bằng chứng dùng ảnh đã tải lên.") String> evidence) {
        public Statement { text = strip(text); evidence = evidence == null ? List.of() : evidence.stream().map(String::strip).toList(); }    }

    public record Decision(@Required String decision, @NotNull(message = "Cần ghi chú quyết định.") @Size(min = 5, max = 2000, message = TEXT) String note) {
        public Decision { decision = strip(decision); note = strip(note); }
    }
}
