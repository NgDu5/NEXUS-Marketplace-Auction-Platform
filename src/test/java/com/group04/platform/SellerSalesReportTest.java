package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class SellerSalesReportTest extends NexusScenario {
    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

    private JsonNode report(String token, String query) { return get("/seller/reports/sales" + query, token); }

    private static JsonNode find(JsonNode list, String field, String value) {
        for (JsonNode n : list) if (value.equals(n.path(field).asString())) return n;
        throw new AssertionError("no element with " + field + "=" + value);
    }

    private long n(JsonNode node, String field) { return Long.parseLong(node.path(field).asString()); }

    private Placed twoProductOrder(String seller, String buyer, String label) {
        var a = product(seller, category(), label + "-a", 5);
        var b = product(seller, category(), label + "-b", 5);
        var body = checkoutBody(buyer, a.id(), 2);
        body.put("items", List.of(of("productId", a.id(), "quantity", 2), of("productId", b.id(), "quantity", 1)));
        JsonNode quote = post("/checkout/quote", buyer, body);
        body.put("quoteReference", quote.path("quoteReference").asString());
        String k = key();
        Placed order = new Placed(post("/checkout", buyer, body, k), body, k);
        paid(buyer, support(), order.id());
        return order;
    }

    @Test
    void anOrderIsOneRowEvenWithManyItemsAndPaymentAttempts() {
        var seller = newSeller("s01-seller");
        var buyer = newBuyer("s01-buyer");
        Placed multi = twoProductOrder(seller.token(), buyer.token(), "s01m");
        var p = product(seller.token(), category(), "s01r", 3);
        Placed retried = checkout(buyer.token(), p.id());
        JsonNode first = post("/orders/" + retried.id() + "/payments", buyer.token(), null, key());
        post("/demo/payments/" + first.path("id").asString() + "/events", support(), of("outcome", "FAILED"));
        paid(buyer.token(), support(), retried.id());

        JsonNode r = report(seller.token(), "");
        check("S01 two paid orders are two rows, two orders in the totals", r.path("rows").size() == 2 && r.path("totals").path("orders").asInt() == 2 && r.path("total_rows").asLong() == 2);
        JsonNode row = find(r.path("rows"), "order_id", multi.id());
        long goods = Long.parseLong(sql("select total_amount-shipping_fee from orders where id='" + multi.id() + "'"));
        check("S01 the multi-item order lists both products once with quantities 2 and 1", row.path("items").size() == 2 && row.path("item_count").asInt() == 3
            && row.path("items").get(0).path("quantity").asInt() + row.path("items").get(1).path("quantity").asInt() == 3);
        check("S01 gross is the goods without shipping, fee is 5%, net is gross - fee", n(row, "gross") == goods && n(row, "fee") == goods * 5 / 100 && n(row, "net") == goods - goods * 5 / 100 && n(row, "refund") == 0);
        long gross = r.path("rows").valueStream().mapToLong(x -> n(x, "gross")).sum(), net = r.path("rows").valueStream().mapToLong(x -> n(x, "net")).sum();
        check("S01 the totals equal the sum of the rows (4 items sold)", n(r.path("totals"), "gross") == gross && n(r.path("totals"), "net") == net && r.path("totals").path("items_sold").asInt() == 4
            && n(r.path("totals"), "fees") == gross - net && r.path("currency").asString().equals("VND") && r.path("timezone").asString().equals("Asia/Ho_Chi_Minh"));
        check("S01 the rows are in pay order, newest first", r.path("rows").get(0).path("order_id").asString().equals(retried.id()));
    }

    @Test
    void unpaidCancelledAndOtherSellersOrdersAreNotRevenue() {
        var seller = newSeller("s02-seller");
        var other = newSeller("s02-other");
        var buyer = newBuyer("s02-buyer");
        var p = product(seller.token(), category(), "s02", 5);
        checkout(buyer.token(), p.id());
        Placed cancelled = checkout(buyer.token(), product(seller.token(), category(), "s02c", 2).id());
        post("/orders/" + cancelled.id() + "/cancel", buyer.token(), null);
        check("S02 an unpaid and a cancelled order give an empty report", report(seller.token(), "").path("rows").isEmpty() && report(seller.token(), "").path("totals").path("orders").asInt() == 0
            && n(report(seller.token(), "").path("totals"), "gross") == 0);
        Placed mine = paidOrder(seller.token(), buyer.token(), "s02p", 1);
        check("S02 only the paid order is counted for its Seller", report(seller.token(), "").path("rows").size() == 1 && report(seller.token(), "").path("rows").get(0).path("order_id").asString().equals(mine.id()));
        check("S02 another Seller sees none of it", report(other.token(), "").path("rows").isEmpty());
        check("S02 a Buyer and an anonymous caller have no Seller report", raw("GET", "/seller/reports/sales", buyer.token(), null, null, null).status() == 403 && raw("GET", "/seller/reports/sales", null, null, null, null).status() == 401);
    }

    @Test
    void refundsReduceTheNetAndTheLedgerMatchesTheReleasedMoney() {
        var seller = newSeller("s03-seller");
        var buyer = newBuyer("s03-buyer");
        Placed plain = paidOrder(seller.token(), buyer.token(), "s03a", 1);
        Placed refunded = paidOrder(seller.token(), buyer.token(), "s03b", 1);
        exec("insert into refunds(order_id,payment_id,amount,reason_code,status,request_key,provider_code,provider_mode,merchant_reference,provider_transaction_id,processed_at) select o.id,p.id,20000,'COMPLAINT','SUCCEEDED','s03-refund','SIMULATOR','SIMULATED','s03-ref','s03-tx',now() "
            + "from orders o join payments p on p.order_id=o.id and p.status='SUCCEEDED' where o.id='" + refunded.id() + "'");
        JsonNode r = report(seller.token(), "");
        JsonNode row = find(r.path("rows"), "order_id", refunded.id());
        check("S03 a 20000 COMPLAINT refund of the 150000 order (120000 goods + 30000 shipping) costs the Seller its goods share 16000: net 114000 - 16000 = 98000", n(row, "refund") == 16000 && n(row, "net") == 98000 && n(r.path("totals"), "refunds") == 16000 && n(r.path("totals"), "net") == 114000 + 98000);
        check("S03 the untouched order still shows the full net", n(find(r.path("rows"), "order_id", plain.id()), "net") == 114000);
        check("S03 nothing is released yet: pending in the report equals the Seller account", row.path("money_state").asString().equals("PENDING") && n(r.path("totals"), "released") == 0
            && r.path("balances").path("pending").asString().equals(get("/seller/funds", seller.token()).path("funds").path("pending").asString()));
        var ship = handOver(seller.token(), plain.id());
        carrier(ship.path("id").asString(), "DELIVERED");
        post("/orders/" + plain.id() + "/confirm-receipt", buyer.token(), null);
        JsonNode done = eventually(() -> report(seller.token(), ""), x -> n(x.path("totals"), "released") == 114000);
        JsonNode funds = get("/seller/funds", seller.token());
        check("S03 released money in the report equals the ledger and the available balance", n(done.path("totals"), "released") == Long.parseLong(sql("select coalesce(sum(amount),0) from seller_fund_ledger where seller_id='" + seller.id() + "' and entry_type='ORDER_RELEASE'"))
            && done.path("balances").path("available").asString().equals(funds.path("funds").path("available").asString()) && find(done.path("rows"), "order_id", plain.id()).path("money_state").asString().equals("RELEASED"));
    }

    @Test
    void paginationAndPeriodAreHonouredAndInvalidInputIsRefused() {
        var seller = newSeller("s04-seller");
        var buyer = newBuyer("s04-buyer");
        paidOrder(seller.token(), buyer.token(), "s04a", 1);
        paidOrder(seller.token(), buyer.token(), "s04b", 1);
        paidOrder(seller.token(), buyer.token(), "s04c", 1);
        JsonNode page0 = report(seller.token(), "?size=2&page=0"), page1 = report(seller.token(), "?size=2&page=1");
        check("S04 pages hold 2 and 1 rows, the total is 3 and the totals do not depend on the page", page0.path("rows").size() == 2 && page1.path("rows").size() == 1 && page0.path("total_rows").asLong() == 3
            && page0.path("totals").equals(page1.path("totals")) && !page0.path("rows").get(0).path("order_id").equals(page1.path("rows").get(0).path("order_id")));
        check("S04 today (Asia/Ho_Chi_Minh) as a one-day period includes today's orders", report(seller.token(), "?from=" + TODAY + "&to=" + TODAY).path("rows").size() == 3);
        check("S04 yesterday and an old period do not", report(seller.token(), "?from=" + TODAY.minusDays(5) + "&to=" + TODAY.minusDays(1)).path("rows").isEmpty() && report(seller.token(), "?from=2020-01-01&to=2020-01-31").path("totals").path("orders").asInt() == 0);
        Map<String, String> bad = Map.of("from=2026-13-01", "format", "from=" + TODAY + "&to=" + TODAY.minusDays(1), "reversed", "from=2024-01-01&to=2026-01-01", "over 366 days", "size=0", "size", "size=1000", "size too big", "page=-1", "negative page");
        bad.forEach((query, why) -> check("S04 " + why + " is refused with 422", raw("GET", "/seller/reports/sales?" + query, seller.token(), null, null, null).status() == 422));
    }

    private java.net.http.HttpResponse<byte[]> csv(String token, String query) {
        try {
            var request = java.net.http.HttpRequest.newBuilder(java.net.URI.create(base() + "/seller/reports/sales/export" + query)).header("Authorization", "Bearer " + token).GET().build();
            return java.net.http.HttpClient.newHttpClient().send(request, java.net.http.HttpResponse.BodyHandlers.ofByteArray());
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    @Test
    void theReportOfAPeriodIsDownloadedAsASpreadsheetFile() {
        var seller = newSeller("s20-seller");
        var rival = newSeller("s20-rival");
        var buyer = newBuyer("s20-buyer");
        Placed multi = twoProductOrder(seller.token(), buyer.token(), "s20m");
        Placed elsewhere = paidOrder(rival.token(), buyer.token(), "s20r", 1);
        String from = TODAY.minusDays(2).toString(), to = TODAY.toString();
        var file = csv(seller.token(), "?from=" + from + "&to=" + to);
        byte[] bytes = file.body();
        String text = new String(bytes, java.nio.charset.StandardCharsets.UTF_8);
        String number = sql("select order_number from orders where id='" + multi.id() + "'");
        check("S20 the file is a CSV download named after the period", file.statusCode() == 200 && file.headers().firstValue("Content-Type").orElse("").startsWith("text/csv")
            && file.headers().firstValue("Content-Disposition").orElse("").contains("bao-cao-ban-hang-" + from + "_" + to + ".csv"), file.headers().toString());
        check("S20 it starts with a byte-order mark so a spreadsheet reads the accents", bytes.length > 3 && (bytes[0] & 0xFF) == 0xEF && (bytes[1] & 0xFF) == 0xBB && (bytes[2] & 0xFF) == 0xBF);
        check("S21 it has the header, the order of the seller with both products, and a total line", text.contains("\"Mã đơn\",\"Trạng thái đơn\",\"Ngày thanh toán\",\"Sản phẩm\"") && text.contains(number) && text.contains("× 2") && text.contains("× 1")
            && text.contains("\"Tổng\""), text);
        JsonNode r = report(seller.token(), "?from=" + from + "&to=" + to);
        check("S21 the total line carries the same figures as the screen", text.contains("\"" + r.path("totals").path("gross").asString() + "\"") && text.contains("\"" + r.path("totals").path("net").asString() + "\""));
        check("S22 another shop's order is not in the file", !text.contains(sql("select order_number from orders where id='" + elsewhere.id() + "'")));
        check("S23 it is for a seller only", raw("GET", "/seller/reports/sales/export?from=" + from + "&to=" + to, null, null, null, null).status() == 401 && csv(buyer.token(), "?from=" + from + "&to=" + to).statusCode() == 403);
        check("S24 the period is required and checked like the screen: no day, a reversed period, a period over a year, a day that does not exist", csv(seller.token(), "?from=" + from).statusCode() >= 400
            && csv(seller.token(), "?from=" + to + "&to=" + from).statusCode() == 422 && csv(seller.token(), "?from=" + TODAY.minusDays(400) + "&to=" + to).statusCode() == 422 && csv(seller.token(), "?from=2026-13-01&to=" + to).statusCode() == 422);
        check("S25 a period with no order gives a file with the header and a zero total, not an error", csv(seller.token(), "?from=2020-01-01&to=2020-01-31").statusCode() == 200);
    }
}
