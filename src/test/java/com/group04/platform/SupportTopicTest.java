package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.aftersales.service.SupportTopics;
import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** What a customer writes to support is given a topic by the platform's own rules, so staff can find and filter conversations. Nothing leaves the system, and the topic decides nothing. */
class SupportTopicTest extends NexusScenario {
    private Resp start(String token, Map<String, Object> body) { return raw("POST", "/conversations", token, new LinkedHashMap<>(body), null, null); }

    private Resp say(String token, String id, String text) { return raw("POST", "/conversations/" + id + "/messages", token, of("text", text), null, null); }

    private JsonNode row(String token, String id, String query) {
        for (JsonNode c : get("/operations/conversations?state=all" + query, token)) if (c.path("id").asString().equals(id)) return c;
        return null;
    }

    @Test
    void theRulesRecogniseTheTopicWithOrWithoutAccents() {
        check("ST01 payment words", SupportTopics.of("Tôi bị trừ tiền hai lần khi thanh toán VNPAY").equals("PAYMENT") && SupportTopics.of("toi bi tru tien 2 lan khi thanh toan").equals("PAYMENT"));
        check("ST02 refund, cancel and complaint words come before the rest", SupportTopics.of("Hàng bị hỏng, tôi muốn hoàn tiền").equals("REFUND") && SupportTopics.of("Cho tôi hủy đơn này").equals("REFUND"));
        check("ST03 delivery, auction, coupon, account and product", SupportTopics.of("Khi nào giao hàng, mã vận đơn là gì").equals("DELIVERY") && SupportTopics.of("Phiên đấu giá hôm nay kết thúc lúc mấy giờ").equals("AUCTION")
            && SupportTopics.of("Mã giảm giá của tôi không dùng được").equals("COUPON") && SupportTopics.of("Tôi quên mật khẩu và không nhận được OTP").equals("ACCOUNT") && SupportTopics.of("Giấy tờ kèm theo sản phẩm có đủ không").equals("PRODUCT"));
        check("ST04 the topic with most phrases wins, and nothing recognised is OTHER", SupportTopics.of("Đơn giao hàng và vận đơn chưa nhận được, tôi cũng muốn xem số dư").equals("DELIVERY") && SupportTopics.of("cảm ơn bạn").equals(SupportTopics.OTHER)
            && SupportTopics.of("   ").equals(SupportTopics.OTHER) && SupportTopics.of(null).equals(SupportTopics.OTHER));
        check("ST05 a phrase has to be a whole word: 'ship' is not found inside another word", SupportTopics.of("relationship issues").equals(SupportTopics.OTHER));
    }

    @Test
    void aSupportConversationCarriesItsTopicForStaffToFilterBy() {
        var buyer = newBuyer("st-buyer");
        var other = newBuyer("st-other");
        String id = start(buyer.token(), of("kind", "SUPPORT", "subject", "Cần hỗ trợ", "text", "Tôi bị trừ tiền hai lần khi thanh toán đơn hàng")).body().path("header").path("id").asString();
        String second = start(other.token(), of("kind", "SUPPORT", "subject", "Cần hỗ trợ", "text", "Phiên đấu giá hôm qua tôi thắng lô nào")).body().path("header").path("id").asString();
        JsonNode mine = row(support(), id, ""), theirs = row(support(), second, "");
        check("ST10 staff see the topic of each conversation in the inbox", mine != null && mine.path("topic").asString().equals("PAYMENT") && theirs != null && theirs.path("topic").asString().equals("AUCTION"), String.valueOf(mine));
        check("ST11 the customer's own inbox does not carry the label", get("/conversations", buyer.token()).valueStream().noneMatch(c -> !c.path("topic").isNull() && !c.path("topic").isMissingNode()));
        check("ST12 staff filter by topic: the payment conversation is there, the auction one is not", row(support(), id, "&topic=PAYMENT") != null && row(support(), second, "&topic=PAYMENT") == null && row(support(), second, "&topic=AUCTION") != null);
        check("ST13 an unknown topic in the filter is refused", raw("GET", "/operations/conversations?topic=MADE_UP", support(), null, null, null).status() == 422);

        say(buyer.token(), id, "Cảm ơn bạn nhé");
        check("ST14 a short thank-you does not wipe the topic", row(support(), id, "").path("topic").asString().equals("PAYMENT"));
        say(buyer.token(), id, "Ngoài ra hàng giao bị hỏng, tôi cần hoàn tiền");
        check("ST15 a new subject changes it", row(support(), id, "").path("topic").asString().equals("REFUND"));
        check("ST16 the database accepts only the known topics and only on support conversations", rejected("update conversations set topic='MADE_UP' where id='" + id + "'"));
    }
}
