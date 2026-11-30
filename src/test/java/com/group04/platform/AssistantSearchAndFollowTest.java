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

/** Phase 2 of the assistant (searching products and auction lots, public data only) and the follow-a-lot offer, with the model replaced by a script. */
@TestPropertySource(properties = {"nexus.assistant.calls-per-buyer-day=50", "nexus.assistant.calls-per-day=100000"})
class AssistantSearchAndFollowTest extends NexusScenario {
    private static final String CHAT = "/conversations/assistant/chat";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    @MockitoBean private GeminiAgent gemini;
    private final Deque<Function<List<JsonNode>, GeminiAgent.Turn>> script = new ArrayDeque<>();
    private final List<String> seen = new ArrayList<>();

    private boolean armed;

    /** Starts (or restarts) a scripted conversation; the mock is set up once per test, because stubbing it again would run the old script. */
    private void arm() {
        script.clear(); seen.clear();
        if (armed) return;
        armed = true;
        when(gemini.available()).thenReturn(true);
        when(gemini.next(anyString(), anyList(), anyList(), anyList(), anyInt())).thenAnswer(invocation -> {
            List<JsonNode> contents = invocation.getArgument(1);
            seen.add(contents.toString());
            return script.pollFirst().apply(contents);
        });
    }

    private static GeminiAgent.Turn call(String name, Map<String, Object> args) {
        JsonNode content = JSON.valueToTree(of("role", "model", "parts", List.of(of("functionCall", of("name", name, "args", args)))));
        return new GeminiAgent.Turn(List.of(new GeminiAgent.Call(name, JSON.valueToTree(args))), "", content);
    }

    private static JsonNode lastResult(List<JsonNode> contents) { return contents.getLast().path("parts").path(0).path("functionResponse").path("response").path("result"); }

    private void then(Function<JsonNode, GeminiAgent.Turn> next) { script.add(c -> next.apply(lastResult(c))); }

    private void say(String text) { script.add(c -> call("reply", of("text", text))); }

    @Test
    void searchShowsOnlyWhatAnyVisitorCouldSeeAndFiltersByWordsAndPrice() {
        arm();
        var seller = newSeller("sf-seller");
        var buyer = newBuyer("sf-buyer");
        var fixed = product(seller.token(), category(), "campro", 3);
        auctionProduct(seller.token(), category(), "onlyauc", 1);
        JsonNode[] r = new JsonNode[5];
        script.add(c -> call("search_products", of("query", "campro")));
        then(x -> { r[0] = x; return call("search_products", of("query", "campro", "max_price", 100000)); });
        then(x -> { r[1] = x; return call("search_products", of("query", "campro", "min_price", 100000, "in_stock_only", true)); });
        then(x -> { r[2] = x; return call("search_products", of("query", "onlyauc")); });
        then(x -> { r[3] = x; return call("product_detail", of("product_id", fixed.id())); });
        then(x -> { r[4] = x; return call("reply", of("text", "Mình tìm thấy một sản phẩm.", "show", List.of(fixed.id()))); });

        JsonNode answer = post(CHAT, buyer.token(), of("question", "Tìm giúp tôi campro"));

        check("SF01 a keyword finds the public listing with price, stock and shop", r[0].path("products").size() == 1 && r[0].path("products").path(0).path("product_id").asString().equals(fixed.id())
            && r[0].path("products").path(0).path("price").asString().equals("120.000 ₫") && r[0].path("products").path(0).path("in_stock").asInt() == 3);
        check("SF02 a price ceiling below the price finds nothing and the model is told not to invent", r[1].path("products").isEmpty() && r[1].path("note").asString().contains("Đừng bịa"));
        check("SF03 a price floor and in-stock filter still find it", r[2].path("products").size() == 1);
        check("SF04 a product sold only by auction is not a fixed-price listing", r[3].path("products").isEmpty());
        check("SF05 the detail repeats the facts and adds a short description", r[4].path("title").asString().contains("campro") && r[4].path("fixed_price_sale").asBoolean() && !r[4].path("description").asString().isEmpty());
        check("SF06 the card links to the product page", answer.path("cards").size() == 1 && answer.path("cards").path(0).path("link").asString().equals("products/" + fixed.id()) && answer.path("cards").path(0).path("kind").asString().equals("PRODUCT"));
    }

    @Test
    void anAuctionLotCanBeFoundReadAboutAndFollowedOnlyAfterTheUserConfirms() {
        arm();
        var seller = newSeller("sf-lotseller");
        var buyer = newBuyer("sf-lotbuyer");
        var p = auctionProduct(seller.token(), category(), "lotzz", 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(3600, 90000), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        JsonNode[] r = new JsonNode[4];
        script.add(c -> call("search_auctions", of("query", "lotzz")));
        then(x -> { r[0] = x; return call("auction_detail", of("auction_id", lot)); });
        then(x -> { r[1] = x; return call("propose_follow_auction", of("auction_id", lot)); });
        then(x -> { r[2] = x; return call("reply", of("text", "Mình đã chuẩn bị theo dõi lô; bạn bấm xác nhận nhé.")); });

        JsonNode answer = post(CHAT, buyer.token(), of("question", "Tìm lô đấu giá lotzz và cho tôi theo dõi"));

        check("SF07 the search finds the lot with its price and times, and never a reserve price", r[0].path("auctions").size() == 1 && r[0].path("auctions").path(0).path("auction_id").asString().equals(lot)
            && r[0].path("auctions").path(0).path("current_price").asString().equals("100.000 ₫") && !r[0].toString().toLowerCase().contains("reserve") && !r[1].toString().toLowerCase().contains("reserve"));
        check("SF08 the detail says it is not followed yet", r[1].path("watching").asBoolean(true) == false && r[1].path("status").asString().equals("Sắp mở"));
        check("SF09 one offer to follow, nothing followed yet", answer.path("actions").size() == 1 && answer.path("actions").path(0).path("kind").asString().equals("FOLLOW_AUCTION")
            && sql("select count(*) from auction_watch where auction_id='" + lot + "'").equals("0"));
        String id = answer.path("actions").path(0).path("id").asString();
        JsonNode done = post("/conversations/assistant/actions/" + id + "/confirm", buyer.token(), null);
        check("SF10 confirming follows the lot as the user, with reminders", done.path("state").asString().equals("EXECUTED") && done.path("link").asString().equals("auctions/" + lot)
            && sql("select count(*) from auction_watch where auction_id='" + lot + "' and buyer_id='" + buyer.id() + "' and remind").equals("1"));
        post("/conversations/assistant/actions/" + id + "/confirm", buyer.token(), null);
        check("SF11 pressing again does not follow twice", sql("select count(*) from auction_watch where auction_id='" + lot + "'").equals("1"));

        arm();
        JsonNode[] again = new JsonNode[2];
        script.add(c -> call("propose_follow_auction", of("auction_id", lot)));
        then(x -> { again[0] = x; return call("my_auctions", of()); });
        then(x -> { again[1] = x; return call("reply", of("text", "Bạn đã theo dõi lô này rồi.")); });
        JsonNode second = post(CHAT, buyer.token(), of("question", "Theo dõi lô đó nữa"));
        check("SF12 offering to follow a lot that is already followed is refused", again[0].path("error").asString().contains("đã theo dõi") && second.path("actions").isEmpty());
        check("SF13 my auctions lists the followed lot as followed and links to it", again[1].path("auctions").path(0).path("watching").asBoolean() && second.path("cards").path(0).path("link").asString().equals("auctions/" + lot));

        arm();
        JsonNode[] bad = new JsonNode[1];
        script.add(c -> call("propose_follow_auction", of("auction_id", "not-a-uuid")));
        then(x -> { bad[0] = x; return call("reply", of("text", "Không được.")); });
        post(CHAT, buyer.token(), of("question", "Theo dõi lô lạ"));
        check("SF14 a made-up lot code is refused, not guessed", bad[0].path("error").asString().contains("Mã không hợp lệ"));
    }

    @Test
    void theCalendarListsTheNextCommonDaysInVietnameseAndCouponsAreOnlyWhatTheBuyerMayUse() {
        arm();
        var buyer = newBuyer("sf-cal");
        JsonNode[] r = new JsonNode[2];
        script.add(c -> call("auction_calendar", of()));
        then(x -> { r[0] = x; return call("usable_coupons", of()); });
        then(x -> { r[1] = x; return call("reply", of("text", "Xong.")); });
        post(CHAT, buyer.token(), of("question", "Lịch đấu giá và mã giảm giá?"));
        check("SF15 the calendar answers with events or says there are none", r[0].has("events"));
        check("SF16 coupons answer with a list (possibly empty) and never another buyer's personal code", r[1].has("coupons") && !r[1].toString().contains(buyer.id()));
    }
}
