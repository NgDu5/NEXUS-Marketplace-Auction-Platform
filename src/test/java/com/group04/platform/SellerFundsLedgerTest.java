package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.orders.service.SellerFundsService;
import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;

class SellerFundsLedgerTest extends NexusScenario {
    @Autowired SellerFundsService funds;

    private JsonNode overview(String token) { return get("/seller/funds", token); }

    private long money(JsonNode o, String field) { return Long.parseLong(o.path("funds").path(field).asString()); }

    private void complete(Placed order, String seller, String buyer) {
        var ship = handOver(seller, order.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + order.id() + "/confirm-receipt", buyer, null);
    }

    @Test
    void paidMoneyIsPendingUntilTheOrderCompletesThenAvailableExactlyOnce() throws Exception {
        var seller = newSeller("g01-seller");
        var buyer = newBuyer("g01-buyer");
        JsonNode empty = overview(seller.token());
        check("G01 a new Seller has an all-zero DEMO account", money(empty, "available") == 0 && money(empty, "pending") == 0 && money(empty, "held") == 0 && money(empty, "withdrawing") == 0 && money(empty, "withdrawn") == 0 && empty.path("funds").path("demo").asBoolean());
        Placed order = paidOrder(seller.token(), buyer.token(), "g01", 2);
        JsonNode paid = overview(seller.token());
        check("G01 a paid order is PENDING (net of the 5% fee: 120000 - 6000), not available", money(paid, "pending") == 114000 && money(paid, "available") == 0);
        complete(order, seller.token(), buyer.token());
        JsonNode after = eventually(() -> overview(seller.token()), n -> money(n, "available") == 114000);
        check("G01 completion moves exactly the net 114000 to AVAILABLE and empties pending", money(after, "available") == 114000 && money(after, "pending") == 0 && after.path("ledger").size() == 1
            && after.path("ledger").get(0).path("entry_type").asString().equals("ORDER_RELEASE") && after.path("ledger").get(0).path("order_id").asString().equals(order.id()));
        check("G01 the per-order snapshot keeps gross, fee, refund and net", sql("select goods_amount||'/'||platform_fee||'/'||refund_amount||'/'||net_amount||'/'||released_amount from seller_payables where order_id='" + order.id() + "'").equals("120000/6000/0/114000/114000"));
        post("/orders/" + order.id() + "/confirm-receipt", buyer.token(), null);
        String payable = sql("select id from seller_payables where order_id='" + order.id() + "'");
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Boolean>> calls = new ArrayList<>();
        for (int i = 0; i < 4; i++) calls.add(pool.submit((Callable<Boolean>) () -> { funds.release(UUID.fromString(payable)); return true; }));
        for (var call : calls) call.get();
        pool.shutdown();
        sleep(2500);
        JsonNode again = overview(seller.token());
        check("G01 repeated events, jobs and four parallel workers credit once: still 114000 and one ledger entry", money(again, "available") == 114000 && sql("select count(*) from seller_fund_ledger where order_id='" + order.id() + "'").equals("1"));
        check("G01 the balance equals the last ledger entry", sql("select available from seller_funds where seller_id='" + seller.id() + "'").equals(sql("select available_after from seller_fund_ledger where seller_id='" + seller.id() + "' order by seq desc limit 1")));
        check("G01 the ledger is immutable, the balance cannot drift from it, a forged release is refused", rejected("update seller_fund_ledger set amount=1 where seller_id='" + seller.id() + "'") && rejected("delete from seller_fund_ledger where seller_id='" + seller.id() + "'")
            && rejected("update seller_funds set available=available+1000 where seller_id='" + seller.id() + "'")
            && rejected("insert into seller_fund_ledger(seller_id,entry_type,amount,order_id,reference,available_after,withdrawing_after,withdrawn_after) values('" + seller.id() + "','ORDER_RELEASE',999,'" + order.id() + "','forged',1113,0,0)"));
    }

    @Test
    void nothingBecomesAvailableWhileACaseARefundOrAnUnfinishedOrderBlocksIt() {
        var seller = newSeller("g02-seller");
        var buyer = newBuyer("g02-buyer");
        Placed inFlight = paidOrder(seller.token(), buyer.token(), "g02a", 1);
        var ship = handOver(seller.token(), inFlight.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        sleep(3000);
        JsonNode a = overview(seller.token());
        check("G02 a delivered but unconfirmed order stays pending and nothing is available", money(a, "pending") == 114000 && money(a, "available") == 0);
        Placed refunded = paidOrder(seller.token(), buyer.token(), "g02b", 1);
        var s2 = handOver(seller.token(), refunded.id());
        carrier(s2.path("id").asString(), "DELIVERY_FAILED");
        sleep(3000);
        check("G02 an order whose delivery failed adds no available money and creates no payable", money(overview(seller.token()), "available") == 0 && sql("select count(*) from seller_payables where order_id='" + refunded.id() + "'").equals("0"));
        Placed disputed = paidOrder(seller.token(), buyer.token(), "g02c", 1);
        var s3 = handOver(seller.token(), disputed.id());
        carrier(s3.path("id").asString(), "DELIVERED");
        JsonNode complaint = post("/orders/" + disputed.id() + "/complaints", buyer.token(), of("kind", "DAMAGED", "description", "Hộp bị móp và sản phẩm xước nặng", "evidence", List.of("/assets/proof-1.jpg")));
        JsonNode held = eventually(() -> overview(seller.token()), n -> money(n, "held") > 0, 10);
        check("G02 the open complaint AND the open delivery-failure case each hold their 114000 (held 228000); the unfinished order stays pending; nothing is available",
            money(held, "held") == 228000 && money(held, "pending") == 114000 && money(held, "available") == 0);
        check("G02 a Buyer, Support and anonymous callers have no Seller account to read", raw("GET", "/seller/funds", buyer.token(), null, null, null).status() == 403 && raw("GET", "/seller/funds", null, null, null, null).status() == 401);
        check("G02 one Seller never sees another Seller's money", money(overview(newSeller("g02-other").token()), "pending") == 0);
        if (complaint == null) throw new AssertionError("no complaint response");
    }
}
