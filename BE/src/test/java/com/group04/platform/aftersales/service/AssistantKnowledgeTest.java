package com.group04.platform.aftersales.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class AssistantKnowledgeTest {
    private final AssistantKnowledge knowledge = new AssistantKnowledge();

    @Test
    void findsTheArticleThatAnswersAQuestionWithOrWithoutAccents() {
        var accented = knowledge.search("Ai duyệt hoàn tiền khi tôi hủy đơn chưa giao?");
        var plain = knowledge.search("ai duyet hoan tien khi toi huy don chua giao");
        assertThat(accented).isNotEmpty();
        assertThat(accented.stream().map(AssistantKnowledge.Passage::topicId)).contains("refund-who-approves");
        assertThat(plain.stream().map(AssistantKnowledge.Passage::id)).containsExactlyElementsOf(accented.stream().map(AssistantKnowledge.Passage::id).toList());
        assertThat(accented.stream().filter(p -> p.topicId().equals("refund-who-approves")).map(AssistantKnowledge.Passage::text)).anyMatch(t -> t.contains("tự động"));
    }

    @Test
    void answersFromTheRulesWrittenForTheAssistantAndFromTheOlderSupportArticles() {
        assertThat(knowledge.search("khi nào có phiên đấu giá thứ mấy").stream().map(AssistantKnowledge.Passage::topicId)).contains("auction-schedule");
        assertThat(knowledge.search("mã giảm giá dùng tối đa mấy mã một đơn").stream().map(AssistantKnowledge.Passage::topicId)).contains("coupon-campaigns");
        assertThat(knowledge.search("khiếu nại hàng bị hư gửi mấy ảnh").stream().map(AssistantKnowledge.Passage::topicId)).contains("complaint-evidence");
        assertThat(knowledge.search("thanh toán VNPAY").stream().map(AssistantKnowledge.Passage::topicId)).contains("payment");
    }

    @Test
    void returnsNothingForWordsThatAreNotAboutNexusAndNeverMoreThanEightPassages() {
        assertThat(knowledge.search("hôm nay trời mưa không")).isEmpty();
        assertThat(knowledge.search("   ")).isEmpty();
        assertThat(knowledge.search("hủy đơn hoàn tiền khiếu nại thanh toán đấu giá mã giảm giá vận chuyển").size()).isLessThanOrEqualTo(8);
    }

    @Test
    void aCitedPassageIsLookedUpByItsStableIdAndNothingElseResolves() {
        var found = knowledge.search("hủy đơn đã thanh toán").getFirst();
        assertThat(knowledge.passage(found.id())).isEqualTo(new AssistantKnowledge.Passage(found.id(), found.topicId(), found.title(), found.text()));
        assertThat(knowledge.passage("external:1")).isNull();
        assertThat(knowledge.passage("cancel-order:99")).isNull();
        assertThat(knowledge.passage("cancel-order:x")).isNull();
        assertThat(knowledge.passage(null)).isNull();
    }
}
