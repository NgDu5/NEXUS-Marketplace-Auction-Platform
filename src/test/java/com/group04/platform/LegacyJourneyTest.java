package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class LegacyJourneyTest extends NexusScenario {

    private JsonNode[] completed(String buyer, String seller, String ops, String oid) {
        post("/seller/orders/" + oid + "/prepare", seller, null);
        String k = key();
        JsonNode ship = post("/seller/orders/" + oid + "/shipment", seller, null, k);
        check("shipment retry same label", post("/seller/orders/" + oid + "/shipment", seller, null, k).path("id").asString().equals(ship.path("id").asString()));
        String event = key();
        post("/demo/shipments/" + ship.path("id").asString() + "/events", ops, of("status", "DELIVERED"), event);
        check("shipment callback replay", post("/demo/shipments/" + ship.path("id").asString() + "/events", ops, of("status", "DELIVERED"), event).path("effect").asString().equals("REPLAY"));
        JsonNode o = get("/orders/" + oid, buyer);
        check("S05 carrier DELIVERED leaves the order DELIVERED, not COMPLETED", o.path("status").asString().equals("DELIVERED") && o.path("completed_at").isNull() && !o.path("receipt_due_at").isNull());
        get("/orders/" + oid + "/invoice", buyer, 404);
        check("R01 no invoice before the buyer confirms or the window ends", sql("select count(*) from invoices where order_id='" + oid + "'").equals("0"));
        check("R01 the buyer confirming receipt completes the order", post("/orders/" + oid + "/confirm-receipt", buyer, null).path("status").asString().equals("COMPLETED"));
        check("R01 confirming again is harmless", post("/orders/" + oid + "/confirm-receipt", buyer, null).path("status").asString().equals("COMPLETED"));
        JsonNode invoice = get("/orders/" + oid + "/invoice", buyer);
        check("one immutable demo invoice", sql("select count(*) from invoices where order_id='" + oid + "'").equals("1"));
        check("one SHIP movement", sql(tpl("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='{o}' and m.kind='SHIP'", "o", oid)).equals("1"));
        return new JsonNode[] {invoice, ship};
    }

    @Test
    void realHttpJourneysConcurrencySecurityAndRecovery() throws Exception {
        String dbName = sql("select current_database()");
        check("test database is private", dbName.startsWith("nexus_private_test"));
        check("test DB non-owner runtime", sql("select (current_user='nexus_app' and not rolsuper)::text from pg_roles where rolname=current_user").equals("true"));
        check("runtime cannot write Flyway history", sql("select has_table_privilege(current_user,'flyway_schema_history','UPDATE')::text").equals("false"));
        check("runtime cannot create tables", rejected("create table should_not_exist(id int)"));
        String sa = login("seller-a"), sb = login("seller-b"), ba = login("buyer-a"), bb = login("buyer-b"), admin = login("admin"), support = login("support");
        String category = category();
        JsonNode me = get("/me", ba);
        String sellerId = get("/me", sa).path("id").asString();
        boolean leaked = false;
        for (String name : me.propertyNames()) if (name.contains("hash") || name.contains("password")) leaked = true;
        check("no hashes leaked in profile", !leaked);
        req("POST", "/auth/register", null, Map.of("email", run + "@test.invalid", "password", PASSWORD, "fullName", "Fake", "phone", "0900000010", "roles", List.of("ADMIN")), null, 422);
        check("registration rejects self elevation", true);
        JsonNode reg = post("/auth/register", null, Map.of("email", run + "@test.invalid", "password", PASSWORD, "fullName", "Fake", "phone", "0900000010", "deliveryAddress", "Fake VN"));
        String registered = post("/auth/login", null, Map.of("email", run + "@test.invalid", "password", PASSWORD)).path("token").asString();
        check("registration grants only BUYER (one role, no list)", get("/me", registered).path("role").asString().equals("BUYER") && !get("/me", registered).has("roles"));
        JsonNode one = loginFull("buyer-b"), two = loginFull("buyer-b");
        post("/auth/logout", one.path("token").asString(), null);
        get("/me", one.path("token").asString(), 401);
        check("logout leaves independent session", get("/me", two.path("token").asString()).path("id").asString().equals(get("/me", bb).path("id").asString()));
        post("/auth/sessions/" + two.path("sessionId").asString() + "/revoke", bb, null);
        get("/me", two.path("token").asString(), 401);
        check("session revoke next request", true);
        String expiredToken = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        String expiredHash = com.group04.platform.platform.crypto.Hashing.sha256(expiredToken);
        String bidder = get("/me", bb).path("id").asString();
        exec(tpl("insert into auth_sessions(user_id,refresh_token_hash,issued_at,last_seen_at,expires_at) values('{u}','{h}',clock_timestamp()-interval '1 hour',clock_timestamp()-interval '1 hour',clock_timestamp()-interval '1 second')", "u", bidder, "h", expiredHash));
        get("/me", expiredToken, 401);
        check("expired session denied", true);
        get("/operations/audit", support, 403);
        put("/users/" + reg.path("id").asString() + "/role", support, of("role", "ADMIN"), 403);
        check("Support cannot administer permissions", true);
        JsonNode custom = post("/roles", admin, of("code", "TEST_" + run.toUpperCase(), "name", "Fake permission test"));
        put("/roles/" + custom.path("id").asString() + "/permissions", admin, of("permissions", List.of()));
        put("/users/" + reg.path("id").asString() + "/role", admin, of("role", custom.path("code").asString()));
        get("/me/cart", registered, 401);
        check("a role change ends the account's old sessions (no stale permissions)", true);
        registered = post("/auth/login", null, Map.of("email", run + "@test.invalid", "password", PASSWORD)).path("token").asString();
        get("/me/cart", registered, 403);
        check("role without the permission is refused next request", true);
        put("/roles/" + custom.path("id").asString() + "/permissions", admin, of("permissions", List.of("CART.MANAGE")));
        get("/me/cart", registered);
        put("/roles/" + custom.path("id").asString() + "/permissions", admin, of("permissions", List.of()));
        get("/me/cart", registered, 403);
        check("permission grant withdrawal next request", true);
        patch("/users/" + reg.path("id").asString() + "/status", admin, of("status", "DISABLED"));
        get("/me", registered, 401);
        check("disabled account session denied", true);
        String adminId = get("/me", admin).path("id").asString();
        patch("/users/" + adminId + "/status", admin, of("status", "DISABLED"), 409);
        check("last Admin protected", true);
        var listed = product(sa, category, "fixed");
        String pid = listed.id(), path = "/seller/products/" + pid;
        JsonNode cur = find(get("/seller/products", sa), pid);
        patch(path, sb, withVersion(listed.body(), cur.path("version").asInt()), 404);
        check("Seller ownership product", true);
        JsonNode addr = get("/me/pickup-addresses", sa).get(0);
        patch("/me/pickup-addresses/" + addr.path("id").asString(), sb, of("label", "Fake", "contactName", "Fake", "contactPhone", "0900000002", "address", "Fake"), 404);
        check("Seller ownership pickup", true);
        JsonNode second = post("/me/pickup-addresses", sa, of("label", "Test " + run, "contactName", "Fake Seller", "contactPhone", "0900000001", "address", "Fake new pickup VN"));
        put("/me/pickup-addresses/" + second.path("id").asString() + "/default", sa, null);
        int defaults = 0;
        for (JsonNode a : get("/me/pickup-addresses", sa)) if (a.path("is_default").asBoolean()) defaults++;
        check("one active default pickup", defaults == 1);
        put("/me/cart", ba, of("productId", pid, "quantity", 1));
        Placed placed = checkout(ba, pid);
        String oid = placed.id();
        check("checkout retry same order", post("/checkout", ba, placed.body(), placed.key()).path("id").asString().equals(oid));
        var changed = new java.util.LinkedHashMap<>(placed.body()); changed.put("recipientName", "Changed");
        post("/checkout", ba, changed, placed.key(), 409);
        check("same key different payload conflicts", true);
        get("/orders/" + oid, bb, 404); get("/orders/" + oid, sb, 404); post("/orders/" + oid + "/cancel", bb, null, null, 404);
        check("order data ownership", true);
        post(path + "/adjustments", sa, of("delta", -3, "reason", "Too low"), key(), 409);
        check("cannot reduce below reserved", true);
        cur = find(get("/seller/products", sa), pid);
        var edit = withVersion(listed.body(), cur.path("version").asInt()); edit.put("title", "Changed live name"); edit.put("price", "999000");
        patch(path, sa, edit);
        patch("/me/pickup-addresses/" + second.path("id").asString(), sa, of("label", "Changed", "contactName", "Changed seller", "contactPhone", "0900000001", "address", "Changed pickup"));
        JsonNode sellerProfile = get("/me", sa);
        patch("/me", sa, of("fullName", "Changed live seller " + run, "phone", sellerProfile.path("phone").asString(), "deliveryAddress", sellerProfile.path("delivery_address").asString()));
        JsonNode snap = get("/orders/" + oid, ba);
        check("order preserves price/product/address snapshots", snap.path("items").get(0).path("unit_price_snapshot").asString().equals("120000")
            && snap.path("items").get(0).path("product_title_snapshot").asString().equals(listed.product().path("title").asString()) && snap.path("pickup_address_snapshot").asString().equals("Fake new pickup VN"));
        post("/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, of("reference", "bad"), null, 401);
        check("public forged callback denied", true);
        JsonNode pay = paid(ba, support, oid);
        post("/demo/payments/" + pay.path("id").asString() + "/events", ba, of("outcome", "SUCCEEDED"), null, 403);
        check("Buyer cannot simulate payment success", true);
        Map<String, Object> wrong = map("reference", pay.path("merchant_reference").asString(), "amount", "1000", "status", "SUCCEEDED", "transactionId", "SIM-TX-" + pay.path("id").asString(), "eventAt", Instant.now().toString());
        Resp forged = raw("POST", "/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback", null, wrong, null, of("X-Demo-Signature", signature(wrong)));
        check("signed wrong amount rejected", forged.status() == 409);
        JsonNode[] done = completed(ba, sa, support, oid);
        JsonNode invoice = done[0], ship = done[1];
        req("POST", "/demo/shipments/" + ship.path("id").asString() + "/events", support, of("status", "IN_TRANSIT", "eventAt", "not-a-date"), key(), 422);
        check("malformed carrier timestamp returns validation error", true);
        get("/orders/" + oid + "/invoice", bb, 404);
        check("invoice snapshot current price independent", invoice.path("items").get(0).path("unit_price_snapshot").asString().equals("120000"));
        check("invoice Seller name captured at checkout", invoice.path("seller_name_snapshot").asString().equals(placed.order().path("seller_name_snapshot").asString()));
        check("invoice immutability guard", rejected("update invoices set seller_name_snapshot='tamper' where order_id='" + oid + "'"));
        post("/demo/shipments/" + ship.path("id").asString() + "/events", support, of("status", "IN_TRANSIT", "eventAt", "2020-01-01T00:00:00Z"), key());
        check("old carrier event cannot regress completion", get("/orders/" + oid, ba).path("shipment").path("delivery_status").asString().equals("DELIVERED"));

        var last = product(sa, category, "last", 1);
        List<Object[]> contenders = new ArrayList<>();
        for (String buyer : List.of(ba, bb)) {
            var body = checkoutBody(buyer, last.id(), 1);
            body.put("quoteReference", post("/checkout/quote", buyer, body).path("quoteReference").asString());
            contenders.add(new Object[] {buyer, body, key()});
        }
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Future<Integer>> raced = new ArrayList<>();
        for (Object[] c : contenders) {
            @SuppressWarnings("unchecked") var body = (Map<String, Object>) c[1];
            raced.add(pool.submit(() -> raw("POST", "/checkout", (String) c[0], body, (String) c[2], null).status()));
        }
        int winners = 0;
        for (var f : raced) { int status = f.get(); if (status == 200) winners++; else if (status != 409) throw new AssertionError("unexpected status " + status); }
        check("two Buyers last unit exactly one checkout", winners == 1);
        check("last unit not oversold", sql("select on_hand_quantity||':'||reserved_quantity from products where id='" + last.id() + "'").equals("1:1"));

        var unknown = product(sa, category, "unknown");
        Placed uo = checkout(ba, unknown.id());
        JsonNode up = post("/orders/" + uo.id() + "/payments", ba, null, key());
        post("/demo/payments/" + up.path("id").asString() + "/events", support, of("outcome", "UNKNOWN"));
        post("/orders/" + uo.id() + "/cancel", ba, null, null, 409);
        post("/orders/" + uo.id() + "/payments", ba, null, key(), 409);
        check("UNKNOWN prevents release and new charge", get("/orders/" + uo.id(), ba).path("status").asString().equals("AWAITING_PAYMENT"));
        post("/demo/payments/" + up.path("id").asString() + "/reconcile", support, of("outcome", "FAILED"));
        post("/orders/" + uo.id() + "/cancel", ba, null);
        check("verified failure cancellation releases once", sql("select reserved_quantity from products where id='" + unknown.id() + "'").equals("0"));
        post("/orders/" + uo.id() + "/cancel", ba, null);
        check("repeated cancel no second release", true);
        post("/demo/payments/" + up.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        JsonNode late = get("/orders/" + uo.id(), ba);
        check("late capture keeps cancelled and opens review", late.path("status").asString().equals("CANCELLED") && late.path("payment_review_status").asString().equals("REQUIRED"));

        var fail = product(sa, category, "shipping");
        Placed fo = checkout(ba, fail.id());
        paid(ba, support, fo.id());
        post("/seller/orders/" + fo.id() + "/prepare", sa, null);
        JsonNode fs = post("/operations/orders/" + fo.id() + "/shipment", support, of("outcome", "UNKNOWN"), key());
        check("carrier UNKNOWN has no fake tracking", fs.path("request_status").asString().equals("UNKNOWN") && fs.path("tracking_code").isNull());
        post("/operations/shipments/" + fs.path("id").asString() + "/reconcile", support, of("outcome", "SUCCEEDED"), key());
        post("/demo/shipments/" + fs.path("id").asString() + "/events", support, of("status", "HANDED_OVER"), key());
        JsonNode stale = post("/demo/shipments/" + fs.path("id").asString() + "/events", support, of("status", "IN_TRANSIT", "eventAt", "2020-01-01T00:00:00Z"), key());
        check("stale shipment event explicit", stale.path("effect").asString().equals("STALE"));
        post("/demo/shipments/" + fs.path("id").asString() + "/events", support, of("status", "DELIVERY_FAILED"), key());
        check("delivery failed keeps stock shipped", sql("select on_hand_quantity||':'||reserved_quantity from products where id='" + fail.id() + "'").equals("2:0") && get("/orders/" + fo.id(), ba).path("status").asString().equals("IN_DELIVERY"));

        var ap = auctionProduct(sa, category, "auction", 1);
        JsonNode auction = post("/seller/auctions", sa, of("productId", ap.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 76)), key());
        String au = auction.path("id").asString();
        post("/seller/auctions/" + au + "/schedule", sa, null);
        eventually(() -> get("/auctions/" + au, null), x -> x.path("status").asString().equals("ACTIVE"));
        post("/auctions/" + au + "/bids", sa, of("amount", "100000"), key(), 403);
        check("auction Seller self bid rejected", true);
        String bk = key();
        JsonNode first = post("/auctions/" + au + "/bids", ba, of("amount", "100000"), bk);
        check("bid retry same identity", post("/auctions/" + au + "/bids", ba, of("amount", "100000"), bk).path("id").asString().equals(first.path("id").asString()));
        List<Future<Integer>> bids = new ArrayList<>();
        bids.add(pool.submit(() -> raw("POST", "/auctions/" + au + "/bids", ba, of("amount", "110000"), key(), null).status()));
        bids.add(pool.submit(() -> raw("POST", "/auctions/" + au + "/bids", bb, of("amount", "120000"), key(), null).status()));
        for (var f : bids) { int status = f.get(); if (status != 200 && status != 409) throw new AssertionError("unexpected bid status " + status); }
        check("concurrent bids highest consistent", get("/auctions/" + au, null).path("highest_amount").asString().equals("120000"));
        eventually(() -> get("/auctions/" + au, bb), x -> x.path("status").asString().equals("WON"), 100);
        check("settlement one result order", sql("select count(*) from orders where auction_id='" + au + "'").equals("1"));
        sleep(2000);
        check("worker repeated ticks no duplicate settlement", sql("select count(*) from orders where auction_id='" + au + "'").equals("1"));
        check("same auction reservation transferred, no additional reserve", sql("select count(*) from inventory_reservations where auction_id='" + au + "' and order_item_id is not null").equals("1")
            && sql("select count(*) from inventory_movements where product_id='" + ap.id() + "' and kind='RESERVE'").equals("1"));
        check("settlement does not SHIP", sql("select count(*) from inventory_movements where product_id='" + ap.id() + "' and kind='SHIP'").equals("0"));
        JsonNode result = find(get("/orders?view=buy", bb), "auction_id", au);
        paid(bb, support, result.path("id").asString());
        completed(bb, sa, support, result.path("id").asString());
        check("auction journey end to end", get("/orders/" + result.path("id").asString(), bb).path("status").asString().equals("COMPLETED"));

        var ep = product(sa, category, "expiry", 1);
        String eid = UUID.randomUUID().toString(), item = UUID.randomUUID().toString(), hold = UUID.randomUUID().toString();
        String defaultPickup = null;
        for (JsonNode a : get("/me/pickup-addresses", sa)) if (a.path("is_default").asBoolean()) defaultPickup = a.path("id").asString();
        exec(tpl("""
            insert into orders(id,order_number,buyer_id,seller_id,seller_name_snapshot,source,checkout_key,request_hash,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot)
            select '{eid}','EXP-{run}','{buyer}','{seller}','Fake Seller','FIXED_PRICE','expiry-{run}',repeat('e',64),'AWAITING_PAYMENT','NONE',150000,30000,'TEST-EXPIRY',clock_timestamp()-interval '1 second','Fake','0900000003','Fake','VN',id,contact_name,contact_phone,address_line from user_addresses where id='{default}';
            insert into order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot) select '{item}','{eid}',id,1,1,sku_code,title,description,condition,main_image_ref,120000,version from products where id='{product}';
            insert into inventory_reservations(id,product_id,order_item_id,quantity,status,expires_at,creation_key,request_hash) values('{hold}','{product}','{item}',1,'HELD',clock_timestamp()-interval '1 second','expiry-hold-{run}',repeat('e',64));
            select apply_inventory_movement('{product}','RESERVE',1,'expiry-reserve-{run}',repeat('e',64),'{hold}',null,'Test expiry fixture')""",
            "eid", eid, "run", run, "buyer", me.path("id").asString(), "seller", sellerId, "default", defaultPickup, "item", item, "product", ep.id(), "hold", hold));
        eventually(() -> get("/orders/" + eid, ba), x -> x.path("status").asString().equals("CANCELLED"));
        check("durable unpaid expiry releases stock", sql("select reserved_quantity from products where id='" + ep.id() + "'").equals("0"));
        check("all product balances agree with movements", sql(BALANCE_MISMATCH).equals("0"));
        check("holds agree with reserved counters", sql("select count(*) from products p where reserved_quantity<>(select coalesce(sum(quantity),0) from inventory_reservations r where r.product_id=p.id and status in('HELD','CONFIRMED'))").equals("0"));

        var dp = auctionProduct(sa, category, "deadline", 1);
        String da = post("/seller/auctions", sa, of("productId", dp.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 12)), key()).path("id").asString();
        post("/seller/auctions/" + da + "/schedule", sa, null);
        eventually(() -> get("/auctions/" + da, null), x -> x.path("status").asString().equals("ACTIVE"));
        Future<?> blocking = pool.submit(() -> exec(tpl("select id from products where id='{p}' for update;select pg_sleep(14) /*deadline-lock-{run}*/", "p", dp.id(), "run", run)));
        eventually(() -> jdbcCount("select count(*) from pg_stat_activity where query like '%deadline-lock-" + run + "%' and pid<>pg_backend_pid() and state='active'"), x -> x.asInt() > 0);
        post("/auctions/" + da + "/bids", ba, of("amount", "100000"), key(), 409);
        blocking.get();
        check("bid waiting on lock past deadline rejected", true);
        eventually(() -> get("/auctions/" + da, null), x -> x.path("status").asString().equals("NO_BIDS"));
        check("no bids releases held unit without order", sql("select reserved_quantity from products where id='" + dp.id() + "'").equals("0") && sql("select count(*) from orders where auction_id='" + da + "'").equals("0"));

        var wp = auctionProduct(sa, category, "winner-expiry", 1);
        String wa = UUID.randomUUID().toString(), wb = UUID.randomUUID().toString(), wo = UUID.randomUUID().toString(), wi = UUID.randomUUID().toString(), wr = UUID.randomUUID().toString(), wm = UUID.randomUUID().toString();
        exec(tpl("""
            insert into auctions(id,product_id,creation_key,request_hash,status,starting_price,bid_increment,starts_at,ends_at,highest_bid_id,winning_bid_id,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,product_version_snapshot,shipping_fee_snapshot,shipping_quote_reference,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,settled_at,winner_payment_due_at)
            select '{wa}',p.id,'winner-expiry-{run}',repeat('f',64),'WON',100000,10000,clock_timestamp()-interval '27 hours',clock_timestamp()-interval '26 hours','{wb}','{wb}',p.sku_code,p.title,p.description,p.condition,p.main_image_ref,p.version,30000,'EXPIRY',ad.id,ad.contact_name,ad.contact_phone,ad.address_line,clock_timestamp()-interval '25 hours',clock_timestamp()-interval '1 hour' from products p join user_addresses ad on ad.user_id=p.seller_id and ad.is_default and ad.is_active where p.id='{product}';
            insert into bids(id,auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) values('{wb}','{wa}','{bidder}',1,100000,'winner-bid-{run}',repeat('f',64),clock_timestamp()-interval '26 hours 30 minutes');
            insert into orders(id,order_number,buyer_id,seller_id,seller_name_snapshot,source,auction_id,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot)
            select '{wo}','WIN-EXP-{run}','{bidder}','{seller}','Fake Seller','AUCTION',id,'AWAITING_PAYMENT','NONE',130000,30000,shipping_quote_reference,winner_payment_due_at,'Fake Winner','0900000004','Fake','VN',pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot from auctions where id='{wa}';
            insert into order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot) select '{wi}','{wo}',product_id,1,1,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,100000,product_version_snapshot from auctions where id='{wa}';
            insert into inventory_reservations(id,product_id,auction_id,quantity,status,creation_key,request_hash) values('{wr}','{product}','{wa}',1,'HELD','winner-hold-{run}',repeat('f',64));
            select apply_inventory_movement('{product}','RESERVE',1,'winner-reserve-{run}',repeat('f',64),'{wr}',null,'Test winner expiry');
            update inventory_reservations set order_item_id='{wi}',transferred_at=clock_timestamp(),expires_at=(select payment_due_at from orders where id='{wo}') where id='{wr}';
            select apply_inventory_movement('{product}','TRANSFER',1,'winner-transfer-{run}',repeat('f',64),'{wr}',null,'Test winner transfer');
            insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values('{wm}','{wo}',1,'winner-pay-{run}',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','WINNER-EXP-{run}',130000,'UNKNOWN',clock_timestamp(),clock_timestamp()+interval '5 minutes')""",
            "wa", wa, "wb", wb, "wo", wo, "wi", wi, "wr", wr, "wm", wm, "run", run, "product", wp.id(), "bidder", bidder, "seller", sellerId));
        sleep(2000);
        check("winner deadline UNKNOWN still holds stock", get("/orders/" + wo, bb).path("status").asString().equals("AWAITING_PAYMENT") && sql("select reserved_quantity from products where id='" + wp.id() + "'").equals("1"));
        post("/demo/payments/" + wm + "/reconcile", support, of("outcome", "FAILED"));
        eventually(() -> get("/auctions/" + wa, null), x -> x.path("status").asString().equals("PAYMENT_EXPIRED"));
        check("winner verified failure expiry releases once, no runner-up", get("/orders/" + wo, bb).path("status").asString().equals("CANCELLED") && sql("select count(*) from orders where auction_id='" + wa + "'").equals("1")
            && sql("select reserved_quantity from products where id='" + wp.id() + "'").equals("0"));
        pool.shutdown();
        regressions(sa, ba, support, category, sellerId, me.path("id").asString());
    }

    private void regressions(String sa, String ba, String support, String category, String sellerId, String buyerAId) {
        var lp = product(sa, category, "late-capture", 2);
        Placed lo = checkout(ba, lp.id());
        String oid = lo.id();
        JsonNode pa = post("/orders/" + oid + "/payments", ba, null, key());
        post("/demo/payments/" + pa.path("id").asString() + "/events", support, of("outcome", "FAILED"));
        JsonNode pb = post("/orders/" + oid + "/payments", ba, null, key());
        check("B1 retry attempt B is PENDING", pb.path("status").asString().equals("PENDING"));
        JsonNode lateEvent = post("/demo/payments/" + pa.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        check("B1 late verified capture applied (no 409)", lateEvent.path("effect").asString().equals("APPLIED") && lateEvent.path("reviewStatus").asString().equals("REQUIRED"));
        JsonNode o = get("/orders/" + oid, ba);
        var statuses = new java.util.HashMap<String, String>();
        for (JsonNode p : o.path("payments")) statuses.put(p.path("id").asString(), p.path("status").asString());
        check("B1 capture persisted, attempt B untouched, review REQUIRED", statuses.get(pa.path("id").asString()).equals("SUCCEEDED") && statuses.get(pb.path("id").asString()).equals("PENDING")
            && o.path("payment_review_status").asString().equals("REQUIRED") && o.path("status").asString().equals("PAID"));
        check("B1 stock stays held (confirmed), not released", sql("select r.status from inventory_reservations r join order_items i on i.id=r.order_item_id where i.order_id='" + oid + "'").equals("CONFIRMED"));
        post("/seller/orders/" + oid + "/prepare", sa, null, null, 409);
        post("/seller/orders/" + oid + "/shipment", sa, null, key(), 409);
        post("/orders/" + oid + "/payments", ba, null, key(), 409);
        check("B1 review blocks handoff and new charge", true);
        JsonNode replay = post("/demo/payments/" + pa.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        check("B1 replay does not double apply", replay.path("effect").asString().equals("REPLAY_OR_TERMINAL") && sql("select count(*) from payments where order_id='" + oid + "' and status='SUCCEEDED'").equals("1"));
        post("/demo/payments/" + pb.path("id").asString() + "/events", support, of("outcome", "SUCCEEDED"));
        o = get("/orders/" + oid, ba);
        check("B1 second capture keeps REQUIRED evidence", o.path("payment_review_status").asString().equals("REQUIRED") && sql("select count(*) from payments where order_id='" + oid + "' and status='SUCCEEDED'").equals("2"));
        boolean opened = false;
        for (JsonNode e : get("/operations/orders/" + oid + "/events", support)) if (e.path("action").asString().equals("PAYMENT.REVIEW_REQUIRED")) opened = true;
        check("B1 timeline records review opening", opened);

        for (String[] change : new String[][] {{"archived", "status='ARCHIVED'"}, {"inactive", "status='INACTIVE'"}, {"noauction", "auction_enabled=false"}}) {
            var bp = auctionProduct(sa, category, "b2-" + change[0], 1);
            String d = post("/seller/auctions", sa, of("productId", bp.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(30, 120)), key()).path("id").asString();
            exec("update products set " + change[1] + ",version=version+1 where id='" + bp.id() + "'");
            post("/seller/auctions/" + d + "/schedule", sa, null, null, 409);
            check("B2 schedule rejected after product " + change[0], sql("select status from auctions where id='" + d + "'").equals("DRAFT") && sql("select reserved_quantity from products where id='" + bp.id() + "'").equals("0"));
        }

        var rp = auctionProduct(sa, category, "recovery", 1);
        String rk = key();
        var body = map("productId", rp.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(40, 300));
        JsonNode firstDraft = post("/seller/auctions", sa, body, rk), again = post("/seller/auctions", sa, body, rk);
        check("auction create retry returns same draft", firstDraft.path("id").asString().equals(again.path("id").asString()) && sql("select count(*) from auctions where product_id='" + rp.id() + "'").equals("1"));
        var other = new java.util.LinkedHashMap<>(body); other.put("startingPrice", "200000");
        post("/seller/auctions", sa, other, rk, 409);
        check("auction create same key different payload conflicts", true);
        JsonNode s1 = post("/seller/auctions/" + firstDraft.path("id").asString() + "/schedule", sa, null), s2 = post("/seller/auctions/" + firstDraft.path("id").asString() + "/schedule", sa, null);
        check("auction schedule retry holds exactly once", s1.path("status").asString().equals("SCHEDULED") && s2.path("status").asString().equals("SCHEDULED")
            && sql("select count(*) from inventory_movements where product_id='" + rp.id() + "' and kind='RESERVE'").equals("1"));

        var xp = auctionProduct(sa, category, "expired-draft", 1);
        String xd = post("/seller/auctions", sa, of("productId", xp.id(), "startingPrice", "100000", "increment", "10000", "eventId", event(1, 14)), key()).path("id").asString();
        sleep(15_000);
        post("/seller/auctions/" + xd + "/schedule", sa, null, null, 409);
        check("expired draft schedule rejected", true);
        JsonNode edited = patch("/seller/auctions/" + xd, sa, of("startingPrice", "150000", "increment", "10000", "eventId", event(30, 300)));
        check("expired draft edited", edited.path("starting_price").asString().equals("150000") && edited.path("status").asString().equals("DRAFT"));
        check("edited draft schedules", post("/seller/auctions/" + xd + "/schedule", sa, null).path("status").asString().equals("SCHEDULED"));
        patch("/seller/auctions/" + xd, sa, of("startingPrice", "160000", "increment", "10000", "eventId", event(30, 300)), 409);
        check("scheduled auction no longer editable", true);

        var cp = product(sa, category, "support-cancel", 2);
        Placed co = checkout(ba, cp.id());
        post("/orders/" + co.id() + "/cancel", sa, null, null, 403);
        check("Seller cannot cancel Buyer order", true);
        JsonNode cancelled = post("/orders/" + co.id() + "/cancel", support, null);
        check("Support cancels eligible unpaid order", cancelled.path("status").asString().equals("CANCELLED") && sql("select reserved_quantity from products where id='" + cp.id() + "'").equals("0"));
        JsonNode ev = get("/operations/orders/" + co.id() + "/events", support);
        boolean actorOk = false, leaks = false;
        for (JsonNode e : ev) { if (e.path("action").asString().equals("ORDER.CANCELLED") && e.path("actor_role").asString().equals("OPERATIONS")) actorOk = true; if (e.has("details") || e.has("actor_id")) leaks = true; }
        check("B4 cancel event actor is operations, no raw details", actorOk && !leaks);
        Placed uo2 = checkout(ba, cp.id());
        JsonNode up2 = post("/orders/" + uo2.id() + "/payments", ba, null, key());
        post("/demo/payments/" + up2.path("id").asString() + "/events", support, of("outcome", "UNKNOWN"));
        post("/orders/" + uo2.id() + "/cancel", support, null, null, 409);
        check("Support cancel blocked while payment UNKNOWN", true);
        post("/demo/payments/" + up2.path("id").asString() + "/reconcile", support, of("outcome", "FAILED"));

        var tp = product(sa, category, "timeline", 1);
        Placed to = checkout(ba, tp.id());
        paid(ba, support, to.id());
        completed(ba, sa, support, to.id());
        var actions = new java.util.HashSet<String>();
        for (JsonNode e : get("/operations/orders/" + to.id() + "/events", support)) actions.add(e.path("action").asString());
        check("B4 order timeline has checkout/payment/prepare/label/carrier events", actions.containsAll(List.of("ORDER.CREATED", "PAYMENT.START", "PAYMENT.VERIFIED_CALLBACK", "ORDER.PREPARING", "SHIPMENT.REQUESTED", "SHIPMENT.VERIFIED_LABEL", "SHIPMENT.CARRIER_EVENT")));
        get("/operations/orders/" + to.id() + "/events", ba, 403);
        check("B4 Buyer cannot read operations timeline", true);

        var fp = product(sa, category, "lost-response", 2);
        put("/me/cart", ba, of("productId", fp.id(), "quantity", 1));
        Placed fo = checkout(ba, fp.id());
        check("checkout cleared cart", get("/me/cart", ba).size() == 0);
        JsonNode replayed = post("/checkout", ba, fo.body(), fo.key());
        check("FE-06 replay after lost response returns same order", replayed.path("id").asString().equals(fo.id()) && sql("select count(*) from orders where checkout_key='" + fo.key() + "'").equals("1"));

        var sp = product(sa, category, "starve", 30);
        String pick = null;
        for (JsonNode a : get("/me/pickup-addresses", sa)) if (a.path("is_default").asBoolean()) pick = a.path("id").asString();
        var script = new StringBuilder();
        List<String> blocked = new ArrayList<>();
        for (int i = 0; i < 26; i++) {
            boolean unknown = i < 25;
            String oo = UUID.randomUUID().toString(), it = UUID.randomUUID().toString(), h = UUID.randomUUID().toString(), pm = UUID.randomUUID().toString();
            script.append(tpl("""
                insert into orders(id,order_number,buyer_id,seller_id,seller_name_snapshot,source,checkout_key,request_hash,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot)
                select '{o}','STV-{run}-{i}','{buyer}','{seller}','Fake Seller','FIXED_PRICE','starve-{run}-{i}',repeat('a',64),'AWAITING_PAYMENT','NONE',150000,30000,'TEST-STARVE',clock_timestamp()-interval '{age} minutes','Fake','0900000003','Fake','VN',id,contact_name,contact_phone,address_line from user_addresses where id='{pick}';
                insert into order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot) select '{it}','{o}',id,1,1,sku_code,title,description,condition,main_image_ref,120000,version from products where id='{product}';
                insert into inventory_reservations(id,product_id,order_item_id,quantity,status,expires_at,creation_key,request_hash) values('{h}','{product}','{it}',1,'HELD',clock_timestamp()-interval '1 minute','starve-hold-{run}-{i}',repeat('a',64));
                select apply_inventory_movement('{product}','RESERVE',1,'starve-reserve-{run}-{i}',repeat('a',64),'{h}',null,'Starvation fixture');
                """, "o", oo, "run", run, "i", i, "buyer", buyerAId, "seller", sellerId, "age", 60 - i, "pick", pick, "it", it, "product", sp.id(), "h", h));
            if (unknown) script.append(tpl("insert into payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at) values('{pm}','{o}',1,'starve-pay-{run}-{i}',repeat('a',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','STARVE-{run}-{i}',150000,'UNKNOWN',clock_timestamp(),clock_timestamp()+interval '30 minutes');\n", "pm", pm, "o", oo, "run", run, "i", i));
            if (unknown) blocked.add(oo);
            if (!unknown) blocked.add("ELIGIBLE:" + oo);
        }
        exec(script.toString());
        String eligible = blocked.stream().filter(s -> s.startsWith("ELIGIBLE:")).findFirst().orElseThrow().substring(9);
        eventually(() -> get("/orders/" + eligible, ba), x -> x.path("status").asString().equals("CANCELLED"), 15);
        check("B3 eligible expiry not starved by 25 UNKNOWN orders", true);
        check("B3 UNKNOWN orders keep holds (no release)", sql("select count(*) from orders o join order_items i on i.order_id=o.id join inventory_reservations r on r.order_item_id=i.id where o.order_number like 'STV-" + run + "-%' and o.status='AWAITING_PAYMENT' and r.status='HELD'").equals("25")
            && sql("select reserved_quantity from products where id='" + sp.id() + "'").equals("25"));
        check("B3 eligible released exactly once", sql("select count(*) from inventory_movements m join inventory_reservations r on r.id=m.reservation_id join order_items i on i.id=r.order_item_id where i.order_id='" + eligible + "' and m.kind='RELEASE'").equals("1"));
        check("DB invariants after regressions: counters = movements = live holds", sql("select count(*) from products p where on_hand_quantity<>(select coalesce(sum(delta_on_hand),0) from inventory_movements m where m.product_id=p.id) or reserved_quantity<>(select coalesce(sum(delta_reserved),0) from inventory_movements m where m.product_id=p.id) or reserved_quantity<>(select coalesce(sum(quantity),0) from inventory_reservations r where r.product_id=p.id and status in('HELD','CONFIRMED'))").equals("0"));
    }

    private static final String BALANCE_MISMATCH = "select count(*) from products p where on_hand_quantity<>(select coalesce(sum(delta_on_hand),0) from inventory_movements m where m.product_id=p.id) or reserved_quantity<>(select coalesce(sum(delta_reserved),0) from inventory_movements m where m.product_id=p.id) or on_hand_quantity<reserved_quantity or reserved_quantity<0";

    private JsonNode jdbcCount(String query) { return tools.jackson.databind.json.JsonMapper.builder().build().valueToTree(jdbc.queryForObject(query, Integer.class)); }

    private static JsonNode find(JsonNode array, String id) { return find(array, "id", id); }

    private static JsonNode find(JsonNode array, String field, String value) {
        for (JsonNode n : array) if (value.equals(n.path(field).asString(null))) return n;
        throw new AssertionError("no element with " + field + "=" + value);
    }

    private static Map<String, Object> withVersion(Map<String, Object> body, int version) {
        var copy = new java.util.LinkedHashMap<>(body);
        copy.put("version", version);
        return copy;
    }
}
