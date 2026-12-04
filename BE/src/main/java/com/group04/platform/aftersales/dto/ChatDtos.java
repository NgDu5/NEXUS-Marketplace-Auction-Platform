package com.group04.platform.aftersales.dto;

import com.group04.platform.platform.validation.Required;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

public final class ChatDtos {
    private ChatDtos() {}

    private static final String TEXT = "Tin nhắn từ 1 đến 1000 ký tự.";

    public record Start(@Required @Pattern(regexp = "SUPPORT|ORDER|SHOP", message = "Loại hội thoại không hợp lệ.") String kind,
                        @Pattern(regexp = "|[0-9a-fA-F-]{36}", message = "Đơn hàng không hợp lệ.") String orderId,
                        @Pattern(regexp = "|[0-9a-fA-F-]{36}", message = "Hồ sơ không hợp lệ.") String caseId,
                        @Size(max = 120, message = "Chủ đề tối đa 120 ký tự.") String subject,
                        @Required @Size(min = 1, max = 1000, message = TEXT) String text,
                        UUID startKey,
                        UUID sellerId) {}

    public record Say(@Required @Size(min = 1, max = 1000, message = TEXT) String text) {}

    public record AskAssistant(@Required @Size(max = 240, message = "Câu hỏi tối đa 240 ký tự.") String question) {}

    /** {@code geminiEnabled}: the fixed-help assistant may use Gemini. {@code agent}: the conversational assistant (look-ups, search, offers to act) is on. */
    public record AssistantAvailability(boolean geminiEnabled, boolean agent) {}

    /** One earlier message of the conversation the browser keeps (the server keeps none). {@code role} is "user" or "assistant". */
    public record ChatTurn(String role, String text) {}

    public record AskAgent(@Required @Size(max = 500, message = "Câu hỏi tối đa 500 ký tự.") String question, List<ChatTurn> history) {}

    /** A fact the assistant found, built by the server from what the tools returned (never from the model's words): where it leads and what it says. */
    public record AgentCard(String kind, String ref, String title, String subtitle, List<String> lines, String link) {}

    /** Something the assistant offers to do. Nothing is done until the user confirms it. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AgentAction(UUID id, String kind, String title, List<String> lines, String confirmLabel, Instant expiresAt) {}

    /** mode: AI (answered by the assistant), UNAVAILABLE (assistant off or unreachable) or LIMIT (today's questions are used up); in the last two the page falls back to its fixed help. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AgentReply(String mode, String text, List<AgentCard> cards, List<AgentAction> actions, List<AssistantCitation> sources, boolean needsStaff) {}

    public record ActionOutcome(UUID id, String state, String message, String link) {}

    public record SupportSession(UUID id) {}

    public record AssistantCitation(String id, String topicId, String title, String excerpt) {}

    public record AssistantAnswer(String kind, List<AssistantCitation> citations) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record AssistantOrder(UUID id, String orderNumber, String status, String deliveryStatus) {}

    /** One line of the inbox. {@code with} is the other side as the viewer sees it: the seller, the buyer, or customer support. */
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Summary(UUID id, String kind, String subject, String status, UUID orderId, String orderNumber, String with, String lastMessage, Instant lastMessageAt, int unread, boolean assigned, boolean mine, String topic) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record MessageView(UUID id, String senderRole, String senderName, boolean mine, String body, boolean masked, Instant createdAt,
                              UUID orderId, String orderNumber, UUID caseId, String topic) {}

    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record Detail(Summary header, List<MessageView> messages, boolean canReply, boolean canClose, boolean canClaim, String assigneeName, String notice) {}
}
