package com.group04.platform;

import static java.util.Map.of;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import com.group04.platform.platform.integration.ai.GeminiPolicySelector;
import com.group04.platform.support.NexusScenario;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@TestPropertySource(properties = {
    "nexus.assistant.calls-per-buyer-day=2",
    "nexus.assistant.calls-per-day=3"
})
class SupportAssistantTest extends NexusScenario {
    private static final String ANSWER = "/conversations/assistant/answer";
    @MockitoBean private GeminiPolicySelector gemini;

    @Test
    void selectsOnlyPublicPoliciesAndCapsCallsAcrossBuyers() {
        when(gemini.available()).thenReturn(true);
        when(gemini.select(anyList(), anyMap())).thenAnswer(invocation -> {
            List<String> signals = invocation.getArgument(0);
            Map<String, String> passages = invocation.getArgument(1);
            check("API provider chỉ nhận từ khóa thanh toán trong danh sách và các đoạn chính sách thanh toán",
                signals.equals(List.of("thanh toan", "vnpay")) && passages.keySet().stream().allMatch(key -> key.startsWith("payment:"))
                    && passages.values().stream().noneMatch(text -> text.contains("khach@example.invalid") || text.contains("NX-998877")));
            return List.of("payment:1");
        });

        var buyer = newBuyer("gemini-buyer");
        var other = newBuyer("gemini-other");
        var seller = newSeller("gemini-seller");
        check("buyer can check whether Gemini is configured", get("/conversations/assistant/availability", buyer.token()).path("geminiEnabled").asBoolean());
        check("guests cannot use the paid endpoint", raw("POST", ANSWER, null, of("question", "Thanh toán"), null, null).status() == 401);
        check("seller can use the assistant; order tracking stays in the app", get("/conversations/assistant/availability", seller.token()).path("geminiEnabled").asBoolean()
            && post(ANSWER, seller.token(), of("question", "Tra cứu đơn bán của tôi")).path("kind").asString().equals("ORDER"));
        check("long or blank questions are rejected", raw("POST", ANSWER, buyer.token(), of("question", "x".repeat(241)), null, null).status() == 422
            && raw("POST", ANSWER, buyer.token(), of("question", " "), null, null).status() == 422);
        check("order tracking goes straight to the in-app flow", post(ANSWER, buyer.token(), of("question", "Tra cứu đơn NX-998877 thanh toán chưa?")).path("kind").asString().equals("ORDER"));
        check("unrecognized topics offer a staff handoff", post(ANSWER, buyer.token(), of("question", "Trời mưa khi nào?")).path("kind").asString().equals("HANDOFF"));
        check("common Vietnamese words do not match payment or complaints after accent folding",
            post(ANSWER, buyer.token(), of("question", "Vì sao vợ tôi thích màu hồng?")).path("kind").asString().equals("HANDOFF"));

        var question = of("question", "Thanh toán VNPAY cho NX-998877, khach@example.invalid");
        var answer = post(ANSWER, buyer.token(), question);
        check("answer contains an exact Nexus passage and its stable article ID", answer.path("kind").asString().equals("GEMINI")
            && answer.path("citations").path(0).path("topicId").asString().equals("payment")
            && answer.path("citations").path(0).path("excerpt").asString().contains("Nexus hỗ trợ VNPAY"));
        check("second request stays under the buyer cap", post(ANSWER, buyer.token(), question).path("kind").asString().equals("GEMINI"));
        check("requests beyond the buyer cap fall back to FAQ", post(ANSWER, buyer.token(), question).path("kind").asString().equals("FAQ"));
        check("another buyer can still use the remaining shared budget", post(ANSWER, other.token(), question).path("kind").asString().equals("GEMINI"));
        check("the exhausted shared budget falls back for every buyer", post(ANSWER, other.token(), question).path("kind").asString().equals("FAQ"));
        check("the shared budget applies to sellers too", post(ANSWER, seller.token(), question).path("kind").asString().equals("FAQ"));
        verify(gemini, times(3)).select(anyList(), anyMap());
    }
}
