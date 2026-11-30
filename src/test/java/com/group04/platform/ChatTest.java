package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** Chat: buyer and seller talk about an order (contact details are hidden), a buyer writes to support and a staff member takes it, only the people in a conversation can read it, and nobody can flood it. */
class ChatTest extends NexusScenario {
    private Resp start(String token, Map<String, Object> body) { return raw("POST", "/conversations", token, new LinkedHashMap<>(body), null, null); }

    private Resp say(String token, String id, String text) { return raw("POST", "/conversations/" + id + "/messages", token, of("text", text), null, null); }

    @Test
    void aBuyerAndASellerTalkAboutAnOrderAndContactDetailsStayHidden() {
        var seller = newSeller("ch1-seller");
        var buyer = newBuyer("ch1-buyer");
        var stranger = newBuyer("ch1-stranger");
        Placed order = paidOrder(seller.token(), buyer.token(), "ch1", 1);

        Resp opened = start(buyer.token(), of("kind", "ORDER", "orderId", order.id(), "text", "Shop ơi hàng gửi hôm nay được không?"));
        String id = opened.body().path("header").path("id").asString();
        check("CH01 the buyer starts a conversation with the seller of the order", opened.status() == 200 && opened.body().path("header").path("kind").asString().equals("ORDER") && opened.body().path("messages").size() == 1, opened.status() + " " + opened.body());
        check("CH02 starting again for the same order continues the same conversation", start(buyer.token(), of("kind", "ORDER", "orderId", order.id(), "text", "Cảm ơn shop")).body().path("header").path("id").asString().equals(id));

        JsonNode asSeller = get("/conversations/" + id, seller.token());
        check("CH03 the seller sees it with the buyer's name and one unread count cleared on opening", asSeller.path("messages").size() == 2 && asSeller.path("header").path("unread").asInt() == 0);
        check("CH04 the seller was told about the new message once, until they read it", sql("select count(*) from notifications where user_id='" + seller.id() + "' and kind='CHAT_MESSAGE'").equals("1"));

        Resp reply = say(seller.token(), id, "Dạ gửi chiều nay. Gọi shop 0912 345 678 hoặc mail shop@gmail.com hoặc zalo.me/shop123 nhé");
        String body = reply.body().path("messages").get(reply.body().path("messages").size() - 1).path("body").asString();
        check("CH05 phone number, e-mail and link are hidden in a message between buyer and seller", reply.status() == 200 && !body.contains("0912") && !body.contains("@") && !body.contains("zalo.me") && body.contains("[đã ẩn]"), body);
        check("CH06 a price with dots is not taken for a phone number", say(buyer.token(), id, "Giá 100.000.000 đồng đúng không ạ?").body().path("messages").toString().contains("100.000.000"));

        check("CH07 a stranger cannot read or write in it", raw("GET", "/conversations/" + id, stranger.token(), null, null, null).status() == 404 && say(stranger.token(), id, "xin chào").status() == 404);
        check("CH08 each person sees it in their own inbox, with the other side named", get("/conversations", buyer.token()).toString().contains(id) && get("/conversations", seller.token()).toString().contains(id) && !get("/conversations", stranger.token()).toString().contains(id));
        check("CH09 a buyer cannot start a conversation about someone else's order", start(stranger.token(), of("kind", "ORDER", "orderId", order.id(), "text", "xin chào")).status() == 404);

        post("/conversations/" + id + "/close", buyer.token(), null);
        check("CH10 after it is closed nobody can add to it (409)", say(seller.token(), id, "còn ai không").status() == 409);
    }

    @Test
    void aBuyerWritesToSupportAndAStaffMemberTakesIt() {
        var buyer = newBuyer("ch2-buyer");
        var other = newBuyer("ch2-other");
        Resp opened = start(buyer.token(), of("kind", "SUPPORT", "subject", "Cần hỗ trợ thanh toán", "text", "Tôi bị trừ tiền hai lần, gọi 0912345678 giúp tôi"));
        String id = opened.body().path("header").path("id").asString();
        check("CH20 the buyer opens a support conversation and keeps their phone number (it is hidden only between buyer and seller)", opened.status() == 200 && opened.body().path("messages").get(0).path("body").asString().contains("0912345678"));

        boolean inQueue = false;
        for (JsonNode c : get("/operations/conversations?state=active&owner=unassigned", support())) if (c.path("id").asString().equals(id)) inQueue = true;
        check("CH21 it appears in the support queue, unassigned", inQueue);
        check("CH22 a buyer cannot see the queue, and another buyer cannot read the conversation", raw("GET", "/operations/conversations", buyer.token(), null, null, null).status() == 403 && raw("GET", "/conversations/" + id, other.token(), null, null, null).status() == 404);

        Resp claimed = raw("POST", "/operations/conversations/" + id + "/claim", support(), null, null, null);
        check("CH23 a staff member takes it", claimed.status() == 200 && claimed.body().path("header").path("mine").asBoolean());
        Resp answer = say(support(), id, "Chúng tôi đang kiểm tra giao dịch của bạn.");
        check("CH24 the staff answer is shown to the buyer as coming from support", answer.status() == 200 && get("/conversations/" + id, buyer.token()).path("messages").toString().contains("Hỗ trợ NEXUS"));
        check("CH25 the buyer was told of the answer", sql("select count(*) from notifications where user_id='" + buyer.id() + "' and kind='CHAT_MESSAGE'").equals("1"));
        check("CH26 admin can take over an assigned support thread", post("/operations/conversations/" + id + "/claim", admin(), null).path("header").path("mine").asBoolean());
        post("/conversations/" + id + "/close", admin(), null);
        check("CH27 the staff member closes it and it leaves the active queue", !get("/operations/conversations?state=active", support()).toString().contains(id) && get("/operations/conversations?state=closed", support()).toString().contains(id));
        var reopened = say(buyer.token(), id, "Tôi cần tra cứu thêm đơn mới.");
        check("CH28 a new message reopens the same thread and retains previous replies", reopened.status() == 200
            && reopened.body().path("header").path("id").asString().equals(id) && reopened.body().path("header").path("status").asString().equals("OPEN")
            && reopened.body().path("messages").size() == 3 && !reopened.body().path("header").path("assigned").asBoolean());
    }

    @Test
    void nobodyCanFloodAConversationOrSendNothing() {
        var buyer = newBuyer("ch3-buyer");
        String id = start(buyer.token(), of("kind", "SUPPORT", "subject", "Thử giới hạn", "text", "tin đầu")).body().path("header").path("id").asString();
        int refused = 0;
        for (int i = 0; i < 25; i++) if (say(buyer.token(), id, "tin " + i).status() == 429) refused++;
        check("CH30 after twenty messages in a minute the buyer is slowed down (429)", refused >= 4, "refused " + refused);
        check("CH31 an empty or over-long message is refused", say(buyer.token(), id, "   ").status() == 422 && say(buyer.token(), id, "x".repeat(1001)).status() == 422);
        check("CH32 a support conversation about an order needs the order to be the buyer's", start(buyer.token(), of("kind", "SUPPORT", "orderId", java.util.UUID.randomUUID().toString(), "text", "hỏi về đơn")).status() == 404);
    }

    @Test
    void assistantHandoffCanBeRetriedWithoutOpeningOrSendingTwice() {
        var buyer = newBuyer("assistant-retry");
        var other = newBuyer("assistant-other");
        String key = UUID.randomUUID().toString();
        var body = of("kind", (Object) "SUPPORT", "subject", "Hỗ trợ thanh toán", "text", "Tôi đã trả tiền nhưng trạng thái chưa đổi.", "startKey", key);

        Resp first = start(buyer.token(), body);
        Resp retry = start(buyer.token(), body);
        check("CH40 both attempts use the same conversation", first.status() == 200 && retry.status() == 200
            && retry.body().path("header").path("id").asString().equals(first.body().path("header").path("id").asString()));
        check("CH41 the handoff message is recorded once", retry.body().path("messages").size() == 1);
        check("CH42 another buyer cannot read the same id by retrying", start(other.token(), body).status() == 404);
        check("CH43 the reused key cannot silently attach a new subject", start(buyer.token(),
            of("kind", "SUPPORT", "startKey", key, "subject", "Chủ đề khác", "text", "Nội dung mới")).status() == 409);
        var followup = start(buyer.token(), of("kind", "SUPPORT", "startKey", UUID.randomUUID().toString(), "text", "Tôi gửi bổ sung thông tin."));
        check("CH43 sending with another request key appends to the same support thread", followup.status() == 200
            && followup.body().path("header").path("id").asString().equals(first.body().path("header").path("id").asString())
            && followup.body().path("messages").size() == 2);
    }

    @Test
    void assistantSearchOnlyListsTheBuyersOwnOrdersAndTheirStatuses() {
        var seller = newSeller("assistant-order-seller");
        var buyer = newBuyer("assistant-order-buyer");
        var other = newBuyer("assistant-order-other");
        Placed paid = paidOrder(seller.token(), buyer.token(), "assistant-order", 1);
        String number = paid.order().path("order_number").asString();

        JsonNode results = get("/conversations/assistant/orders?q=" + number.toLowerCase(java.util.Locale.ROOT), buyer.token());
        JsonNode own = results.get(0);
        check("CH44 the buyer finds their order and current status", results.size() == 1 && own != null
            && own.path("id").asString().equals(paid.id()) && own.path("status").asString().equals("PAID"));
        check("CH45 the projection contains only id, number, order status, and shipment status", own.size() == 4
            && own.has("order_number") && own.has("delivery_status"));
        check("CH46 another buyer cannot look up this order", get("/conversations/assistant/orders?q=" + number, other.token()).size() == 0);
        check("CH47 seller sees their own sold order, while admins use the staff queue",
            get("/conversations/assistant/orders?q=" + number, seller.token()).valueStream().anyMatch(item -> item.path("id").asString().equals(paid.id()))
                && raw("GET", "/conversations/assistant/orders", admin(), null, null, null).status() == 403);
        var sellerSent = start(seller.token(), of("kind", "SUPPORT", "orderId", paid.id(), "text", "Hỗ trợ tôi xử lý đơn bán này."));
        String sellerThread = sellerSent.body().path("header").path("id").asString();
        check("CH48 seller can contact support about an owned order and the buyer cannot read that thread", sellerSent.status() == 200
            && sellerSent.body().path("messages").get(0).path("order_id").asString().equals(paid.id())
            && get("/conversations/support", seller.token()).path("id").asString().equals(sellerThread)
            && raw("GET", "/conversations/" + sellerThread, buyer.token(), null, null, null).status() == 404);
    }
}
