package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.support.CapturedMail;
import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice5aTest extends NexusScenario {

    @Test
    void f01PayableIsRecordedOnceAfterCompletionAndPaidOutOnce() {
        var seller = newSeller("f01-seller");
        var other = newSeller("f01-other");
        var buyer = newBuyer("f01-buyer");
        Placed order = paidOrder(seller.token(), buyer.token(), "f01", 2);
        check("F01 nothing is owed before the order completes", get("/seller/payables", seller.token()).size() == 0);
        var ship = handOver(seller.token(), order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        check("F01 nor when it is only delivered", get("/seller/payables", seller.token()).size() == 0);
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode payables = get("/seller/payables", seller.token());
        JsonNode p = payables.get(0);
        check("F01 completing records exactly one payable: goods 120000, fee 5% = 6000, net 114000, shipping kept apart", payables.size() == 1 && p.path("goods_amount").asString().equals("120000") && p.path("platform_fee").asString().equals("6000")
            && p.path("net_amount").asString().equals("114000") && p.path("shipping_fee").asString().equals("30000") && p.path("fee_bps").asInt() == 500 && p.path("status").asString().equals("PENDING"));
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        check("F01 completing again does not create a second payable", sql("select count(*) from seller_payables where order_id='" + order.id() + "'").equals("1"));
        check("F01 the fee was copied onto the order when it was created", sql("select platform_fee_bps from orders where id='" + order.id() + "'").equals("500"));
        check("F01 another seller sees nothing, a buyer cannot ask", get("/seller/payables", other.token()).size() == 0 && raw("GET", "/seller/payables", buyer.token(), null, null, null).status() == 403);
        check("F01 the Admin per-order payout is retired (HCJJ0T-91): no endpoint, nobody can pay out for the seller", raw("POST", "/admin/payables/" + p.path("id").asString() + "/payout", admin(), null, null, null).status() >= 400
            && raw("POST", "/admin/payables/" + p.path("id").asString() + "/payout", support(), null, null, null).status() >= 400);
        JsonNode listed = get("/admin/payables?status=PENDING", admin());
        boolean found = false;
        for (JsonNode n : listed) if (n.path("id").asString().equals(p.path("id").asString())) found = true;
        check("F01 the Admin still sees the payable in the list (read only)", found);
        JsonNode funds = eventually(() -> get("/seller/funds", seller.token()), n -> n.path("funds").path("available").asString().equals("114000"));
        check("F01 the net 114000 becomes available exactly once, with one ledger entry", funds.path("funds").path("available").asString().equals("114000") && sql("select count(*) from seller_fund_ledger where order_id='" + order.id() + "'").equals("1"));
        check("F01 a released payable can no longer be changed", rejected("update seller_payables set net_amount=net_amount+1 where id='" + p.path("id").asString() + "'") && rejected("update seller_payables set refund_amount=5 where id='" + p.path("id").asString() + "'"));
        Placed refunded = paidOrder(seller.token(), buyer.token(), "f01-refunded", 1);
        var s2 = handOver(seller.token(), refunded.id());
        carrier(s2.path("id").asString(), "DELIVERY_FAILED");
        check("F01 an order that never completes never creates a payable", sql("select count(*) from seller_payables where order_id='" + refunded.id() + "'").equals("0"));
    }

    @Test
    void u06u07PasswordChangeResetAndLoginThrottling() {
        exec("delete from auth_throttle where scope in ('reset-token','password-change','login-ip','register-ip','reset-mail')");
        var user = newBuyer("u06");
        String email = user.email();
        String second = post("/auth/login", null, of("email", email, "password", PASSWORD)).path("token").asString();
        String newPassword = "A-much-better-Passw0rd!";
        check("U06 a wrong current password is refused", raw("POST", "/auth/change-password", user.token(), of("currentPassword", "not-my-password-1", "newPassword", newPassword), null, null).status() == 422);
        check("U06 a weak new password is refused", raw("POST", "/auth/change-password", user.token(), of("currentPassword", PASSWORD, "newPassword", "short"), null, null).status() == 422);
        post("/auth/change-password", user.token(), of("currentPassword", PASSWORD, "newPassword", newPassword));
        check("U07 the session that changed the password stays, every other one is signed out", raw("GET", "/me", user.token(), null, null, null).status() == 200 && raw("GET", "/me", second, null, null, null).status() == 401);
        check("U06 the old password no longer logs in, the new one does", raw("POST", "/auth/login", null, of("email", email, "password", PASSWORD), null, null).status() == 401
            && raw("POST", "/auth/login", null, of("email", email, "password", newPassword), null, null).status() == 200);

        int before = (int) CapturedMail.countTo(email);
        JsonNode known = post("/auth/forgot-password", null, of("email", email));
        JsonNode unknown = post("/auth/forgot-password", null, of("email", run + "-nobody@test.invalid"));
        check("U06 asking for a reset answers the same for a known and an unknown e-mail (same message and challenge shape, only the ids differ)", known.path("message").equals(unknown.path("message")) && known.path("challenge").size() == unknown.path("challenge").size()
            && known.path("challenge").path("codeLength").equals(unknown.path("challenge").path("codeLength")) && known.path("challenge").path("resendsLeft").equals(unknown.path("challenge").path("resendsLeft")));
        check("U06 only the registered address received a message", CapturedMail.countTo(email) == before + 1 && CapturedMail.countTo(run + "-nobody@test.invalid") == 0);
        String token = post("/auth/forgot-password/verify", null, of("challengeId", known.path("challenge").path("challengeId").asString(), "code", CapturedMail.lastCode(email))).path("token").asString();
        check("U06 the token issued after the code is random and only its hash is stored", token != null && token.length() >= 40 && sql("select count(*) from password_reset_tokens where token_hash='" + Hashing.sha256(token) + "'").equals("1")
            && sql("select count(*) from password_reset_tokens where token_hash='" + token + "'").equals("0"));
        String live = post("/auth/login", null, of("email", email, "password", newPassword)).path("token").asString();
        check("U06 a wrong token is refused", raw("POST", "/auth/reset-password", null, of("token", "definitely-not-a-valid-token-value-0123456789", "newPassword", "Another-Passw0rd-Here!"), null, null).status() == 422);
        check("U06 a weak password is refused and does not burn the token", raw("POST", "/auth/reset-password", null, of("token", token, "newPassword", "tiny"), null, null).status() == 422);
        String reset = "Reset-Passw0rd-Success!";
        post("/auth/reset-password", null, of("token", token, "newPassword", reset));
        check("U06 the reset signs every session out and the new password works", raw("GET", "/me", live, null, null, null).status() == 401 && raw("POST", "/auth/login", null, of("email", email, "password", reset), null, null).status() == 200
            && raw("POST", "/auth/login", null, of("email", email, "password", newPassword), null, null).status() == 401);
        check("U06 the token cannot be used a second time", raw("POST", "/auth/reset-password", null, of("token", token, "newPassword", "Yet-Another-Passw0rd!"), null, null).status() == 422);
        String expired = resetToken(email);
        exec("update password_reset_tokens set expires_at=clock_timestamp()-interval '1 second',created_at=clock_timestamp()-interval '31 minutes' where token_hash='" + Hashing.sha256(expired) + "'");
        check("U06 an expired token is refused", raw("POST", "/auth/reset-password", null, of("token", expired, "newPassword", "Expired-Passw0rd-Try!"), null, null).status() == 422);
        String newest = resetToken(email);
        resetToken(email);
        check("U06 asking again invalidates the earlier unused token", raw("POST", "/auth/reset-password", null, of("token", newest, "newPassword", "Superseded-Passw0rd!"), null, null).status() == 422);
        check("U06 a reset request leaves an audit trail without the token", sql("select count(*) from audit_logs where action='USER.PASSWORD_RESET_REQUESTED' and actor_id='" + user.id() + "'").equals("4") && sql("select count(*) from audit_logs where details like '%" + token + "%'").equals("0"));
    }

    private String resetToken(String email) {
        JsonNode started = post("/auth/forgot-password", null, of("email", email));
        return post("/auth/forgot-password/verify", null, of("challengeId", started.path("challenge").path("challengeId").asString(), "code", CapturedMail.lastCode(email))).path("token").asString();
    }

    @Test
    void u06RepeatedWrongPasswordsBlockTheAccountWithoutRevealingIfItExists() {
        var user = newBuyer("u06-throttle");
        String unknown = run + "-ghost@test.invalid";
        for (String email : new String[] {user.email(), unknown}) {
            for (int i = 0; i < 5; i++) check("U06 attempt " + (i + 1) + " with a wrong password is a plain 401 for " + (email.equals(unknown) ? "unknown" : "known"), raw("POST", "/auth/login", null, of("email", email, "password", "wrong-password-" + i), null, null).status() == 401);
            Resp blocked = raw("POST", "/auth/login", null, of("email", email, "password", email.equals(unknown) ? "anything" : PASSWORD), null, null);
            check("U06 the sixth attempt is blocked with 429, even with the right password, identically for known and unknown e-mails", blocked.status() == 429 && blocked.code().equals("TOO_MANY_ATTEMPTS"));
        }
        exec("update auth_throttle set blocked_until=clock_timestamp()-interval '1 second' where scope='login' and key_hash='" + Hashing.sha256(user.email()) + "'");
        check("U06 once the block ends the right password logs in again and clears the counter", raw("POST", "/auth/login", null, of("email", user.email(), "password", PASSWORD), null, null).status() == 200
            && sql("select count(*) from auth_throttle where scope='login' and key_hash='" + Hashing.sha256(user.email()) + "'").equals("0"));
        check("U06 the counters never hold an e-mail in clear", sql("select count(*) from auth_throttle where key_hash like '%@%'").equals("0"));
    }

    @Test
    void nx19SellerCancelsBeforeBidsAndAdminSuspendsAfterwards() {
        var seller = newSeller("nx19-seller");
        var bidder = newBuyer("nx19-bidder");
        var other = newBuyer("nx19-other");
        var draftProduct = auctionProduct(seller.token(), category(), "nx19-draft", 1);
        String draft = post("/seller/auctions", seller.token(), of("productId", draftProduct.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(60, 600)), key()).path("id").asString();
        check("NX-19 a reason is required", raw("POST", "/seller/auctions/" + draft + "/cancel", seller.token(), of("reason", ""), null, null).status() == 422);
        check("NX-19 only the owner can cancel", raw("POST", "/seller/auctions/" + draft + "/cancel", newSeller("nx19-rival").token(), of("reason", "Không phải phiên của tôi"), null, null).status() == 404);
        check("NX-19 a draft is cancelled without touching stock", post("/seller/auctions/" + draft + "/cancel", seller.token(), of("reason", "Nhập sai giá khởi điểm")).path("status").asString().equals("CANCELLED")
            && sql("select reserved_quantity from products where id='" + draftProduct.id() + "'").equals("0"));
        var p = auctionProduct(seller.token(), category(), "nx19-sched", 1);
        String sched = post("/seller/auctions", seller.token(), of("productId", p.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 16)), key()).path("id").asString();
        post("/seller/auctions/" + sched + "/schedule", seller.token(), null);
        check("NX-19 scheduling holds one unit", sql("select reserved_quantity from products where id='" + p.id() + "'").equals("1"));
        eventually(() -> get("/auctions/" + sched, null), x -> x.path("status").asString().equals("ACTIVE"));
        post("/auctions/" + sched + "/bids", bidder.token(), of("amount", "100000"), key());
        check("NX-19 once someone has bid, the seller can no longer cancel on their own", raw("POST", "/seller/auctions/" + sched + "/cancel", seller.token(), of("reason", "Tôi đổi ý không bán nữa"), null, null).code().equals("HAS_BIDS"));
        check("NX-19 staff cannot suspend (only an Admin)", raw("POST", "/operations/auctions/" + sched + "/suspend", support(), of("reason", "Nhân viên thử dừng phiên"), null, null).status() == 403);
        JsonNode stopped = post("/operations/auctions/" + sched + "/suspend", admin(), of("reason", "Mô tả sản phẩm sai sự thật, dừng phiên để bảo vệ người mua"));
        check("NX-19 the Admin stops it: CANCELLED, the bid stays as history, the unit is released once", stopped.path("status").asString().equals("CANCELLED") && stopped.path("bid_count").asString().equals("1")
            && sql("select reserved_quantity from products where id='" + p.id() + "'").equals("0") && sql("select count(*) from inventory_movements where product_id='" + p.id() + "' and operation_key='auction-cancel:" + sched + "'").equals("1"));
        check("NX-19 the seller and the bidder were told, an uninvolved buyer was not", kinds(seller.token()).contains("AUCTION_CANCELLED") && kinds(bidder.token()).contains("AUCTION_CANCELLED") && !kinds(other.token()).contains("AUCTION_CANCELLED"));
        check("NX-19 no new bid is accepted", raw("POST", "/auctions/" + sched + "/bids", other.token(), of("amount", "120000"), key(), null).status() == 409);
        check("NX-19 suspending again is a replay (still one release)", post("/operations/auctions/" + sched + "/suspend", admin(), of("reason", "Mô tả sản phẩm sai sự thật, dừng phiên để bảo vệ người mua")).path("status").asString().equals("CANCELLED")
            && sql("select count(*) from inventory_movements where product_id='" + p.id() + "' and kind='RELEASE'").equals("1"));
        sleep(14000);
        check("NX-19 a cancelled auction never settles into a winner order, and its history is still public", sql("select count(*) from orders where auction_id='" + sched + "'").equals("0")
            && get("/auctions/" + sched, null).path("status").asString().equals("CANCELLED"));
    }

    private java.util.List<String> kinds(String token) {
        var out = new java.util.ArrayList<String>();
        for (JsonNode n : get("/me/notifications", token)) out.add(n.path("kind").asString());
        return out;
    }
}
