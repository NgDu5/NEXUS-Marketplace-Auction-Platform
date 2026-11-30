package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/** The rules added on 27/11/2026: a cart of several shops (one order is still one shop), messages to a shop, and recorded agreement to the documents. */
@TestPropertySource(properties = {"nexus.legal.require-auction-consent=true", "nexus.legal.require-registration-consent=true"})
class SavedCartShopChatConsentTest extends NexusScenario {

    @Test
    void cartKeepsSeveralShopsAndAnOrderStaysOneShop() {
        var buyer = newAcceptedBuyer("sc-buyer");
        var first = product(newAcceptedSeller("sc-first").token(), category(), "sc-a", 3);
        var second = product(newAcceptedSeller("sc-second").token(), category(), "sc-b", 3);
        put("/me/cart", buyer.token(), map("productId", first.id(), "quantity", 1));
        JsonNode cart = put("/me/cart", buyer.token(), map("productId", second.id(), "quantity", 2));
        check("SC01 both shops are kept, each line naming its shop", cart.size() == 2 && !cart.get(0).path("seller_id").asString().equals(cart.get(1).path("seller_id").asString())
            && !cart.get(0).path("seller_name").asString().isBlank(), cart.toString());
        var body = checkoutBody(buyer.token(), first.id(), 1);
        body.put("items", List.of(map("productId", first.id(), "quantity", 1), map("productId", second.id(), "quantity", 1)));
        var mixed = raw("POST", "/checkout/quote", buyer.token(), body, null, null);
        check("SC02 one order cannot hold two shops", mixed.code().equals("CART_SELLER_MISMATCH"), mixed.body().toString());
        checkout(buyer.token(), first.id(), 1);
        check("SC03 ordering one shop leaves the other shop's saved item", get("/me/cart", buyer.token()).size() == 1);
    }

    @Test
    void aBuyerWritesToAShopWithoutAnOrder() {
        var buyer = newAcceptedBuyer("sm-buyer");
        var seller = newAcceptedSeller("sm-seller");
        JsonNode opened = post("/conversations", buyer.token(), map("kind", "SHOP", "sellerId", seller.id(), "text", "Món này còn không? Gọi mình 0912345678"));
        String id = opened.path("header").path("id").asString();
        check("SM01 the conversation is with the shop and phone numbers are hidden", opened.path("header").path("kind").asString().equals("SHOP")
            && !opened.path("messages").get(0).path("body").asString().contains("0912345678"), opened.toString());
        JsonNode again = post("/conversations", buyer.token(), map("kind", "SHOP", "sellerId", seller.id(), "text", "Mình hỏi thêm"));
        check("SM02 one open conversation per buyer and shop", again.path("header").path("id").asString().equals(id));
        JsonNode reply = post("/conversations/" + id + "/messages", seller.token(), map("text", "Dạ còn ạ"));
        check("SM03 the shop reads and answers it", reply.path("messages").size() == 3 && get("/conversations", seller.token()).toString().contains(id));
        var stranger = newAcceptedBuyer("sm-other");
        check("SM04 nobody else can open it", raw("GET", "/conversations/" + id, stranger.token(), null, null, null).status() == 404);
        check("SM05 a buyer is not a shop", raw("POST", "/conversations", buyer.token(), map("kind", "SHOP", "sellerId", stranger.id(), "text", "chào"), null, null).status() == 404);
    }

    @Test
    void registrationAndBiddingNeedARecordedAgreement() {
        var refused = raw("POST", "/auth/register", null, map("email", run + "-cn@test.invalid", "password", PASSWORD, "fullName", "Fake Consent", "phone", "0900000031"), null, null);
        check("CN01 no account without accepting the terms", refused.status() == 422 || refused.status() == 400, refused.body().toString());
        var buyer = newAcceptedBuyer("cn-buyer");
        JsonNode mine = get("/me/consents", buyer.token());
        check("CN02 registration recorded the two documents with their version", mine.path("version").asString().equals("1.0") && mine.path("accepted").toString().contains("TERMS")
            && mine.path("accepted").toString().contains("PRIVACY") && !mine.path("accepted").toString().contains("AUCTION"), mine.toString());
        var early = raw("POST", "/auctions/" + java.util.UUID.randomUUID() + "/bids", buyer.token(), map("amount", "100000"), key(), null);
        check("CN03 bidding is refused until the auction rules are accepted", early.code().equals("AUCTION_TERMS_REQUIRED"), early.body().toString());
        JsonNode after = post("/me/consents", buyer.token(), map("document", "AUCTION"));
        check("CN04 the agreement is kept once", after.path("accepted").toString().contains("AUCTION")
            && post("/me/consents", buyer.token(), map("document", "AUCTION")).path("accepted").size() == after.path("accepted").size());
        var late = raw("POST", "/auctions/" + java.util.UUID.randomUUID() + "/bids", buyer.token(), map("amount", "100000"), key(), null);
        check("CN05 after agreeing, the next rule decides", !late.code().equals("AUCTION_TERMS_REQUIRED"), late.body().toString());
        check("CN06 an unknown document is refused", raw("POST", "/me/consents", buyer.token(), map("document", "EVERYTHING"), null, null).status() >= 400);
    }

    private Account newAcceptedBuyer(String label) {
        String email = run + "-" + label + "@test.invalid";
        JsonNode reg = post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Fake " + label, "phone", "0900000032", "acceptTerms", true));
        String token = post("/auth/login", null, map("email", email, "password", PASSWORD)).path("token").asString();
        addAddress(token, "Nhà " + label, "HCM", "HCM-001", "12 Lê Lợi", true);
        return new Account(reg.path("id").asString(), token, email);
    }

    private Account newAcceptedSeller(String label) {
        String email = run + "-" + label + "@test.invalid";
        JsonNode reg = post("/auth/register", null, map("email", email, "password", PASSWORD, "fullName", "Fake " + label, "phone", "0900000033", "accountType", "SELLER",
            "application", applicationBody(label), "acceptTerms", true));
        String token = post("/auth/login", null, map("email", email, "password", PASSWORD)).path("token").asString();
        JsonNode application = get("/me/seller-application", token).get(0);
        post("/operations/seller-applications/" + application.path("id").asString() + "/approve", admin(), null);
        return new Account(reg.path("id").asString(), token, email);
    }
}
