package com.group04.platform;

import static java.util.Map.of;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.group04.platform.platform.integration.ai.GeminiAgent;
import com.group04.platform.support.NexusScenario;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * The conversational assistant, with the model replaced by a script. What is tested is everything around the model: which data a tool may reach, what leaves the system, that the cards and citations come from
 * the tools and not from the model's words, that an offer does nothing until the user confirms it (once, by the right user), and that the loop and the daily budget are bounded.
 */
@TestPropertySource(properties = {"nexus.assistant.calls-per-buyer-day=4", "nexus.assistant.calls-per-day=100000"})
class AssistantAgentTest extends NexusScenario {
    private static final String CHAT = "/conversations/assistant/chat";
    private static final String ACTIONS = "/conversations/assistant/actions/";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @MockitoBean private GeminiAgent gemini;

    private final Deque<Function<List<JsonNode>, GeminiAgent.Turn>> script = new ArrayDeque<>();
    private final List<String> seen = new ArrayList<>();
    private final List<List<String>> allowedSeen = new ArrayList<>();

    private boolean armed;

    /** Starts (or restarts) a scripted conversation: the queue and the record of what the model saw are emptied; the mock is set up only once per test, because stubbing it again would run the old script. */
    private void arm() {
        script.clear(); seen.clear(); allowedSeen.clear();
        if (armed) return;
        armed = true;
        when(gemini.available()).thenReturn(true);
        when(gemini.next(anyString(), anyList(), anyList(), anyList(), anyInt())).thenAnswer(invocation -> {
            List<JsonNode> contents = invocation.getArgument(1);
            seen.add(contents.toString());
            allowedSeen.add(List.copyOf(invocation.<List<String>>getArgument(3)));
            return script.pollFirst().apply(contents);
        });
    }

    private static GeminiAgent.Turn call(String name, Map<String, Object> args) {
        JsonNode content = JSON.valueToTree(of("role", "model", "parts", List.of(of("functionCall", of("name", name, "args", args)))));
        return new GeminiAgent.Turn(List.of(new GeminiAgent.Call(name, JSON.valueToTree(args))), "", content);
    }

    private static GeminiAgent.Turn reply(String text, Map<String, Object> more) {
        var args = new java.util.LinkedHashMap<String, Object>(more);
        args.put("text", text);
        return call("reply", args);
    }

    private static JsonNode lastResult(List<JsonNode> contents) { return contents.getLast().path("parts").path(0).path("functionResponse").path("response").path("result"); }

    private void step(GeminiAgent.Turn turn) { script.add(c -> turn); }

    private String numberOf(Placed order, String token) { return get("/orders/" + order.id(), token).path("order_number").asString(); }

    private JsonNode ask(String token, String question) { return post(CHAT, token, of("question", question)); }

    @Test
    void theAssistantIsOffForGuestsAndWhenItIsNotConfiguredAndTellsThePageSo() {
        var buyer = newBuyer("aa-off");
        when(gemini.available()).thenReturn(false);
        check("AA01 a guest cannot use it", raw("POST", CHAT, null, of("question", "Xin chào"), null, null).status() == 401);
        check("AA02 availability says the conversational assistant is off", !get("/conversations/assistant/availability", buyer.token()).path("agent").asBoolean());
        JsonNode off = ask(buyer.token(), "Đơn của tôi ở đâu?");
        check("AA03 a question gets an UNAVAILABLE reply with no text, so the page shows its fixed help", off.path("mode").asString().equals("UNAVAILABLE") && off.path("text").asString().isEmpty() && off.path("cards").isEmpty());
        arm();
        check("AA04 availability says it is on when configured", get("/conversations/assistant/availability", buyer.token()).path("agent").asBoolean());
        check("AA05 blank and over-long questions are refused before any model call", raw("POST", CHAT, buyer.token(), of("question", " "), null, null).status() == 422
            && raw("POST", CHAT, buyer.token(), of("question", "x".repeat(501)), null, null).status() == 422 && seen.isEmpty());
    }

    @Test
    void aToolReachesOnlyTheCallersOwnOrdersAndNothingPersonalLeavesTheSystem() {
        arm();
        var seller = newSeller("aa-seller");
        var a = newBuyer("aa-a");
        var b = newBuyer("aa-b");
        Placed orderA = paidOrder(seller.token(), a.token(), "aa-a", 2);
        Placed orderB = paidOrder(seller.token(), b.token(), "aa-b", 2);
        String numberA = numberOf(orderA, a.token()), numberB = numberOf(orderB, b.token());
        JsonNode[] results = new JsonNode[2];
        step(call("my_orders", of()));
        script.add(c -> { results[0] = lastResult(c); return call("order_detail", of("order_number", numberB)); });
        script.add(c -> { results[1] = lastResult(c); return call("order_detail", of("order_number", numberA)); });
        step(reply("Đơn của bạn đang được người bán chuẩn bị.", of("show", List.of(numberA, numberB, "NX-DOES-NOT-EXIST"))));

        JsonNode answer = ask(a.token(), "Đơn của tôi ở đâu?");

        check("AA06 the list holds only the caller's order", results[0].path("orders").size() == 1 && results[0].path("orders").path(0).path("order_number").asString().equals(numberA));
        check("AA07 another buyer's order number is simply not found", !results[1].path("found").asBoolean(true) && !results[1].toString().contains("Acceptance aa-b"));
        check("AA08 the reply is AI mode with the model's text", answer.path("mode").asString().equals("AI") && answer.path("text").asString().contains("chuẩn bị"));
        check("AA09 only the caller's own order becomes a card, with its page link; invented and foreign references are dropped",
            answer.path("cards").size() == 1 && answer.path("cards").path(0).path("ref").asString().equals(numberA) && answer.path("cards").path(0).path("link").asString().equals("orders/" + orderA.id()));
        String everything = String.join("\n", seen);
        check("AA10 no email, phone number, name or address of the user is in anything sent to the model",
            !everything.contains(a.email()) && !everything.contains("0900000021") && !everything.contains("12 Lê Lợi") && !everything.contains("Fake aa-a") && !everything.contains("Nhà aa-a"));
        check("AA11 the order facts the model did get are there (status in words, total)", everything.contains("Đang chuẩn bị") && everything.contains("150.000"));
    }

    @Test
    void whatTheUserTypesIsMaskedBeforeItIsSentAndOldTurnsAreCleanedAndAlternate() {
        arm();
        var a = newBuyer("aa-mask");
        step(reply("Mình không thể xem số thẻ. Bạn vui lòng không gửi thông tin này.", of()));
        JsonNode answer = post(CHAT, a.token(), of("question", "Gọi 0912 345 678 hoặc mail khach@example.invalid, thẻ 4111 1111 1111 1111 giúp tôi",
            "history", List.of(of("role", "assistant", "text", "Chào bạn"), of("role", "user", "text", "Đơn NX-1 mail old@example.invalid"), of("role", "user", "text", "ok"), of("role", "assistant", "text", "Vâng"))));
        String sent = seen.getFirst();
        check("AA12 the reply came back", answer.path("mode").asString().equals("AI"));
        check("AA13 the phone number, email and card number never reach the model", !sent.contains("0912") && !sent.contains("khach@") && !sent.contains("old@") && !sent.contains("4111")
            && sent.contains("[số điện thoại]") && sent.contains("[email]") && sent.contains("[số]"));
        JsonNode first = JSON.readTree(sent);
        check("AA14 the conversation starts with a user turn, roles alternate and ends with the new question",
            first.path(0).path("role").asString().equals("user") && first.path(first.size() - 1).path("role").asString().equals("user")
                && java.util.stream.IntStream.range(1, first.size()).allMatch(i -> !first.path(i).path("role").asString().equals(first.path(i - 1).path("role").asString())));
    }

    @Test
    void policyAnswersCiteOnlyPassagesThatWereReallyFound() {
        arm();
        var a = newBuyer("aa-policy");
        JsonNode[] found = new JsonNode[1];
        step(call("policy_search", of("query", "ai duyệt hoàn tiền khi hủy đơn chưa giao")));
        script.add(c -> {
            found[0] = lastResult(c);
            String real = found[0].path("passages").path(0).path("id").asString();
            return reply("Hủy đơn trước khi giao thì hoàn tự động.", of("sources", List.of(real, "invented:9", "refund-who-approves:99")));
        });
        JsonNode answer = ask(a.token(), "Ai duyệt hoàn tiền khi tôi hủy đơn chưa giao?");
        check("AA15 the search found the refund article", found[0].path("found").asBoolean() && found[0].toString().contains("refund-who-approves"));
        check("AA16 only the passage that was really returned is cited, as its exact text", answer.path("sources").size() == 1 && !answer.path("sources").path(0).path("excerpt").asString().isEmpty()
            && found[0].toString().contains(answer.path("sources").path(0).path("excerpt").asString().substring(0, 30)));
        JsonNode none = lastCall(() -> { step(call("policy_search", of("query", "hôm nay trời mưa"))); script.add(c -> reply("Mình chỉ hỗ trợ việc mua bán trên Nexus.", of())); return ask(a.token(), "Hôm nay trời mưa không?"); });
        check("AA17 a question about nothing Nexus finds no passage and the model is told not to guess", none.path("mode").asString().equals("AI") && seen.getLast().contains("Đừng đoán"));
    }

    private JsonNode lastCall(java.util.function.Supplier<JsonNode> run) { return run.get(); }

    @Test
    void anOfferDoesNothingUntilTheRightUserConfirmsItAndOnlyOnce() {
        arm();
        var seller = newSeller("aa-os");
        var buyer = newBuyer("aa-o");
        var other = newBuyer("aa-other");
        Placed order = paidOrder(seller.token(), buyer.token(), "aa-o", 2);
        String number = numberOf(order, buyer.token());
        step(call("propose_cancel_request", of("order_number", number, "reason", "Tôi đặt nhầm màu muốn hủy trước khi giao")));
        step(reply("Mình đã chuẩn bị yêu cầu hủy. Chưa gửi gì cho đến khi bạn bấm xác nhận.", of()));

        JsonNode answer = ask(buyer.token(), "Tôi đặt nhầm, hủy đơn " + number + " giúp tôi");

        check("AA18 one offer is returned with its label and expiry", answer.path("actions").size() == 1 && answer.path("actions").path(0).path("kind").asString().equals("CANCEL_REQUEST")
            && answer.path("actions").path(0).path("confirm_label").asString().equals("Gửi yêu cầu hủy") && !answer.path("actions").path(0).path("expires_at").asString().isEmpty());
        String id = answer.path("actions").path(0).path("id").asString();
        check("AA19 the model was told nothing is done yet", seen.getLast().contains("CHƯA có gì được gửi"));
        check("AA20 proposing created no case and no notification for the seller", sql("select count(*) from order_cases where order_id='" + order.id() + "'").equals("0")
            && !get("/me/notifications", seller.token()).toString().contains("CASE_CANCEL_REQUEST"));
        check("AA21 another user cannot confirm or dismiss it (404) and nothing happens", raw("POST", ACTIONS + id + "/confirm", other.token(), null, null, null).status() == 404
            && raw("POST", ACTIONS + id + "/dismiss", other.token(), null, null, null).status() == 404 && sql("select count(*) from order_cases where order_id='" + order.id() + "'").equals("0"));
        check("AA22 a guest cannot confirm", raw("POST", ACTIONS + id + "/confirm", null, null, null, null).status() == 401);

        JsonNode done = post(ACTIONS + id + "/confirm", buyer.token(), null);
        check("AA23 confirming runs the real use case: a cancel request is open for the order and the seller was told", done.path("state").asString().equals("EXECUTED") && done.path("link").asString().equals("cases")
            && sql("select count(*) from order_cases where order_id='" + order.id() + "' and case_type='CANCEL_REQUEST' and status<>'RESOLVED'").equals("1")
            && get("/me/notifications", seller.token()).toString().contains("CASE_CANCEL_REQUEST"));
        JsonNode again = post(ACTIONS + id + "/confirm", buyer.token(), null);
        check("AA24 confirming again changes nothing: same answer, still one case", again.path("state").asString().equals("EXECUTED") && again.path("message").asString().equals(done.path("message").asString())
            && sql("select count(*) from order_cases where order_id='" + order.id() + "'").equals("1"));
        check("AA25 dismissing a finished offer does not undo it", post(ACTIONS + id + "/dismiss", buyer.token(), null).path("state").asString().equals("EXECUTED"));
        check("AA26 the stored offer cannot be edited afterwards, even by the database user", rejected("update assistant_actions set params='{}'::jsonb where id='" + id + "'")
            && rejected("update assistant_actions set state='PROPOSED', decided_at=null where id='" + id + "'"));
    }

    @Test
    void anOfferThatCannotWorkIsRefusedToTheModelAndNeverStored() {
        arm();
        var seller = newSeller("aa-rs");
        var buyer = newBuyer("aa-r");
        var other = newBuyer("aa-r2");
        Placed shipped = paidOrder(seller.token(), buyer.token(), "aa-r-ship", 2);
        handOver(seller.token(), shipped.id());
        Placed unshipped = paidOrder(seller.token(), buyer.token(), "aa-r-wait", 2);
        Placed foreign = paidOrder(seller.token(), other.token(), "aa-r-foreign", 2);
        String shippedNo = numberOf(shipped, buyer.token()), waitingNo = numberOf(unshipped, buyer.token()), foreignNo = numberOf(foreign, other.token());
        JsonNode[] r = new JsonNode[4];
        step(call("propose_cancel_request", of("order_number", shippedNo, "reason", "Muốn hủy đơn này đi")));
        script.add(c -> { r[0] = lastResult(c); return call("propose_cancel_request", of("order_number", foreignNo, "reason", "Muốn hủy đơn của người khác")); });
        script.add(c -> { r[1] = lastResult(c); return call("propose_complaint", of("order_number", waitingNo, "kind", "DAMAGED", "description", "Hàng bị hỏng")); });
        script.add(c -> { r[2] = lastResult(c); return call("propose_cancel_request", of("order_number", waitingNo, "reason", "ok")); });
        script.add(c -> { r[3] = lastResult(c); return reply("Mình chưa đề xuất được.", of()); });

        JsonNode answer = ask(buyer.token(), "Hủy mấy đơn giúp tôi");

        check("AA27 an order already with the carrier cannot be cancelled by request: the model is told to use a complaint", r[0].path("error").asString().contains("bàn giao"));
        check("AA28 someone else's order is not found", r[1].path("error").asString().contains("Không tìm thấy"));
        check("AA29 a complaint on an order that has not shipped is refused", r[2].path("error").asString().contains("Chỉ khiếu nại được khi hàng đã bàn giao"));
        check("AA30 a reason that is too short is refused", r[3].path("error").asString().contains("5 ký tự"));
        check("AA31 nothing was stored and the reply carries no offer", answer.path("actions").isEmpty() && sql("select count(*) from assistant_actions where user_id='" + buyer.id() + "'").equals("0"));
    }

    @Test
    void complaintStaffMessageAndCartOffersRunAsTheUserThroughTheNormalUseCases() {
        arm();
        var seller = newSeller("aa-cs");
        var buyer = newBuyer("aa-c");
        Placed delivered = paidOrder(seller.token(), buyer.token(), "aa-c-del", 2);
        var ship = handOver(seller.token(), delivered.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        String number = numberOf(delivered, buyer.token());
        var otherSeller = newSeller("aa-cs2");
        var shelf = product(otherSeller.token(), category(), "aa-c-shelf", 3);

        step(call("propose_complaint", of("order_number", number, "kind", "DAMAGED", "description", "Hộp móp và bình bị nứt khi nhận hàng")));
        step(call("propose_staff_message", of("subject", "Hỏi về đơn đã giao", "message", "Tôi muốn hỏi thêm về khiếu nại của đơn", "order_number", number)));
        step(call("propose_add_to_cart", of("product_id", shelf.id(), "quantity", 2)));
        step(reply("Mình đã chuẩn bị ba đề xuất, bạn bấm xác nhận từng cái nhé.", of()));
        JsonNode answer = ask(buyer.token(), "Hàng bị nứt, nhắn nhân viên giúp và thêm bình khác vào giỏ");
        check("AA32 three offers, none done yet", answer.path("actions").size() == 3 && sql("select count(*) from order_cases where order_id='" + delivered.id() + "'").equals("0")
            && sql("select count(*) from cart_items i join carts c on c.id=i.cart_id where c.user_id='" + buyer.id() + "'").equals("0"));
        String complaint = idOf(answer, "COMPLAINT"), staff = idOf(answer, "STAFF_MESSAGE"), cart = idOf(answer, "ADD_TO_CART");

        check("AA33 the complaint is opened exactly as the form would open it", post(ACTIONS + complaint + "/confirm", buyer.token(), null).path("state").asString().equals("EXECUTED")
            && sql("select count(*) from order_cases where order_id='" + delivered.id() + "' and case_type='COMPLAINT' and complaint_kind='DAMAGED'").equals("1"));
        JsonNode sent = post(ACTIONS + staff + "/confirm", buyer.token(), null);
        post(ACTIONS + staff + "/confirm", buyer.token(), null);
        check("AA34 the message reaches support once, about the order, and the answer links to the conversation", sent.path("state").asString().equals("EXECUTED") && sent.path("link").asString().startsWith("messages/")
            && sql("select count(*) from conversations where buyer_id='" + buyer.id() + "' and kind='SUPPORT'").equals("1"));
        check("AA35 the cart gets the product once, even if the button is pressed twice", post(ACTIONS + cart + "/confirm", buyer.token(), null).path("state").asString().equals("EXECUTED")
            && post(ACTIONS + cart + "/confirm", buyer.token(), null).path("state").asString().equals("EXECUTED")
            && sql("select quantity from cart_items i join carts c on c.id=i.cart_id where c.user_id='" + buyer.id() + "'").equals("2"));

        // a seller cannot be offered their own product; the cart keeps saved items of several shops
        arm();
        var own = product(otherSeller.token(), category(), "aa-c-own", 2);
        JsonNode[] r = new JsonNode[1];
        step(call("propose_add_to_cart", of("product_id", own.id(), "quantity", 1)));
        script.add(c -> { r[0] = lastResult(c); return reply("Không thêm được.", of()); });
        ask(otherSeller.token(), "Thêm sản phẩm của tôi vào giỏ");
        check("AA36 your own product cannot be offered for your cart", r[0].path("error").asString().contains("chính mình"));
        arm();
        var elsewhere = product(seller.token(), category(), "aa-c-other-shop", 2);
        step(call("propose_add_to_cart", of("product_id", elsewhere.id(), "quantity", 1)));
        step(reply("Mình đã chuẩn bị.", of()));
        JsonNode mixed = ask(buyer.token(), "Thêm sản phẩm này vào giỏ");
        var added = raw("POST", ACTIONS + mixed.path("actions").path(0).path("id").asString() + "/confirm", buyer.token(), null, null, null);
        check("AA37 a cart that already holds another shop's product takes this one too",
            added.status() == 200 && added.body().path("state").asString().equals("EXECUTED")
                && sql("select count(distinct p.seller_id) from cart_items i join carts c on c.id=i.cart_id join products p on p.id=i.product_id where c.user_id='" + buyer.id() + "'").equals("2"));
    }

    private static String idOf(JsonNode answer, String kind) {
        for (JsonNode a : answer.path("actions")) if (a.path("kind").asString().equals(kind)) return a.path("id").asString();
        throw new AssertionError("no offer of kind " + kind);
    }

    @Test
    void aDismissedOfferCannotRunAndTheSameOfferIsNotMadeTwice() {
        arm();
        var buyer = newBuyer("aa-d");
        step(call("propose_staff_message", of("subject", "Cần hỗ trợ", "message", "Tôi cần nói chuyện với nhân viên")));
        step(reply("Bạn bấm gửi nhé.\\nCảm ơn bạn.", of()));
        JsonNode first = ask(buyer.token(), "Cho tôi gặp nhân viên");
        check("AA49 a line break the model wrote as the two characters backslash-n becomes a real line break", first.path("text").asString().equals("Bạn bấm gửi nhé.\nCảm ơn bạn."));
        String id = first.path("actions").path(0).path("id").asString();
        step(call("propose_staff_message", of("subject", "Cần hỗ trợ", "message", "Tôi cần nói chuyện với nhân viên")));
        step(reply("Bạn bấm gửi nhé.", of()));
        JsonNode second = ask(buyer.token(), "Cho tôi gặp nhân viên");
        check("AA38 asking again returns the same pending offer instead of a second one", second.path("actions").path(0).path("id").asString().equals(id)
            && sql("select count(*) from assistant_actions where user_id='" + buyer.id() + "'").equals("1"));
        check("AA39 dismissing closes it", post(ACTIONS + id + "/dismiss", buyer.token(), null).path("state").asString().equals("DISMISSED"));
        JsonNode late = post(ACTIONS + id + "/confirm", buyer.token(), null);
        check("AA40 a dismissed offer cannot be confirmed: it stays DISMISSED and nothing was sent", late.path("state").asString().equals("DISMISSED") && get("/conversations", buyer.token()).isEmpty());
    }

    @Test
    void theLoopIsBoundedTheLastRoundMayOnlyReplyAndPlainTextIsAccepted() {
        arm();
        var buyer = newBuyer("aa-loop");
        for (int i = 0; i < 8; i++) step(call("my_wallet", of()));
        JsonNode stuck = ask(buyer.token(), "Ví tôi còn bao nhiêu?");
        check("AA41 a model that never replies is stopped after five rounds plus a forced sixth, and the page falls back", seen.size() == 6 && stuck.path("mode").asString().equals("UNAVAILABLE"));
        check("AA42 the forced round may only call reply", allowedSeen.get(5).equals(List.of("reply")) && allowedSeen.get(0).size() > 10 && allowedSeen.get(0).contains("propose_cancel_request"));
        arm();
        script.add(c -> new GeminiAgent.Turn(List.of(), "Chào bạn, mình giúp được gì?", JSON.valueToTree(of("role", "model", "parts", List.of(of("text", "Chào bạn"))))));
        JsonNode text = ask(buyer.token(), "Xin chào");
        check("AA43 a plain-text answer is accepted as the reply", text.path("mode").asString().equals("AI") && text.path("text").asString().startsWith("Chào bạn"));
        arm();
        script.add(c -> null);
        check("AA44 a model call that fails gives UNAVAILABLE, not an error", ask(buyer.token(), "Còn đó không").path("mode").asString().equals("UNAVAILABLE"));
    }

    @Test
    void theLookUpsAQuestionPlainlyNeedsAreRunBeforeTheModelIsAskedSoOneCallIsEnough() {
        arm();
        var seller = newSeller("aa-pf-s");
        var buyer = newBuyer("aa-pf");
        var other = newBuyer("aa-pf2");
        Placed mine = paidOrder(seller.token(), buyer.token(), "aa-pf-mine", 2);
        Placed theirs = paidOrder(seller.token(), other.token(), "aa-pf-theirs", 2);
        String number = numberOf(mine, buyer.token()), foreign = numberOf(theirs, other.token());

        step(call("reply", of("text", "Đơn của bạn đang được chuẩn bị.", "show", List.of(number))));
        JsonNode first = ask(buyer.token(), "Đơn hàng của tôi đang ở đâu?");
        check("AA50 a question about the user's own order reaches the model with the order already looked up: one model call is enough", seen.size() == 1
            && seen.getFirst().contains(number) && seen.getFirst().contains("Đang chuẩn bị") && seen.getFirst().contains("Dữ liệu hệ thống đã tra sẵn")
            && first.path("mode").asString().equals("AI") && first.path("cards").size() == 1 && first.path("cards").path(0).path("ref").asString().equals(number));
        check("AA51 the turn log shows one round and the tool that ran for it", sql("select rounds||'|'||array_to_string(tools, ',') from assistant_turns where user_id='" + buyer.id() + "' order by created_at desc limit 1").startsWith("1|")
            && sql("select count(*) from assistant_turns where user_id='" + buyer.id() + "' and 'my_orders' = any(tools)").equals("1"));

        arm();
        step(call("reply", of("text", "Hủy đơn chưa giao thì hoàn tự động.", "sources", List.of("refund-who-approves:0"))));
        JsonNode general = ask(buyer.token(), "Hủy đơn đã thanh toán thì hoàn tiền thế nào?");
        check("AA52 a general question gets the help passages with it and none of the user's own data", seen.size() == 1 && seen.getFirst().contains("hoàn tự động") && !seen.getFirst().contains(number)
            && !seen.getFirst().contains("[my_orders]") && !seen.getFirst().contains("[my_wallet]"));
        check("AA53 the prefetched passage can be cited", general.path("sources").size() == 1 && general.path("sources").path(0).path("topicId").asString().equals("refund-who-approves"));

        arm();
        step(call("reply", of("text", "Mình chưa tìm thấy đơn đó.", "show", List.of(foreign))));
        JsonNode nosy = ask(buyer.token(), "Đơn " + foreign + " của tôi đang ở đâu?");
        check("AA54 another buyer's order number prefetches nothing and shows no card", !seen.getFirst().contains("Đang chuẩn bị") && !seen.getFirst().contains("[order_detail]") && nosy.path("cards").isEmpty());

        arm();
        step(call("reply", of("text", "Ví là nơi giữ số dư của bạn.", "show", List.of())));
        ask(buyer.token(), "Số dư ví là gì?");
        check("AA55 a question that is not about the user's own wallet does not fetch it", !seen.getFirst().contains("[my_wallet]") && !seen.getFirst().contains("balance"));
    }

    @Test
    void theDailyBudgetIsEnforcedAndTheLogKeepsNoQuestionText() {
        arm();
        var buyer = newBuyer("aa-limit");
        for (int i = 0; i < 4; i++) {
            step(call("my_wallet", of()));
            step(reply("Bạn chưa có ví.", of()));
            check("AA45 question " + (i + 1) + " of 4 is answered", ask(buyer.token(), "Ví tôi thế nào " + i + "?").path("mode").asString().equals("AI"));
        }
        JsonNode over = ask(buyer.token(), "Câu thứ năm");
        check("AA46 the fifth question of the day gets LIMIT and no model call", over.path("mode").asString().equals("LIMIT") && seen.size() == 8);
        check("AA47 every turn is logged with its tools and outcome", sql("select count(*) from assistant_turns where user_id='" + buyer.id() + "' and outcome='ANSWERED' and 'my_wallet' = any(tools)").equals("4")
            && sql("select count(*) from assistant_turns where user_id='" + buyer.id() + "' and outcome='LIMIT'").equals("1"));
        check("AA48 the log has no column that could hold what the user wrote", sql("select count(*) from information_schema.columns where table_name='assistant_turns' and column_name in ('question','text','answer','message','body')").equals("0"));
    }
}
