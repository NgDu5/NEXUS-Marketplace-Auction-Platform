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
        @Size(max = 5, message = "Tối đa 5 ảnh bằng chứng.") List<@Pattern(regexp = "(/assets/|https://).{3,500}", message = "Ảnh dùng đường dẫn /assets/ hoặc HTTPS.") String> evidence) {
        public Complaint {
            kind = strip(kind); description = strip(description); evidence = evidence == null ? List.of() : evidence.stream().map(String::strip).toList();
        }
    }

    public record CancelRequest(@Required @Size(min = 5, max = 2000, message = TEXT) String reason) {
        public CancelRequest { reason = strip(reason); }
    }

    public record Statement(@Required @Size(min = 5, max = 2000, message = TEXT) String text) {
        public Statement { text = strip(text); }
    }

    public record Decision(@Required String decision, @NotNull(message = "Cần ghi chú quyết định.") @Size(min = 5, max = 2000, message = TEXT) String note) {
        public Decision { decision = strip(decision); note = strip(note); }
    }
}
