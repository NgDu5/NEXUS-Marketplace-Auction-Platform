package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class AuditSlice5bTest extends NexusScenario {

    @Test
    void o04AdminCanFindAndPageThroughMoreThanOneHundredUsers() {
        String prefix = "bulk-" + run + "-";
        exec(tpl("insert into users(email,full_name,phone,password_hash,status,role_id) select '{prefix}'||g||'@test.invalid','Bulk '||g,'0900000'||lpad(g::text,3,'0'),'!NOLOGIN!','ACTIVE',(select id from roles where code='BUYER') from generate_series(1,120) g", "prefix", prefix));
        Set<String> seen = new HashSet<>();
        int pages = 0;
        for (int page = 0; ; page++) {
            JsonNode batch = get("/operations/users?q=" + prefix + "&size=50&page=" + page, admin());
            if (batch.size() == 0) break;
            pages++;
            for (JsonNode u : batch) check("O04 no user appears twice across pages", seen.add(u.path("id").asString()));
            if (page > 5) throw new AssertionError("paging does not terminate");
        }
        check("O04 120 users are all reachable through 3 pages of 50 (50+50+20)", seen.size() == 120 && pages == 3);
        check("O04 searching by e-mail finds the one person wanted among many", get("/operations/users?q=" + prefix + "120@&size=5", admin()).size() == 1);
        var newest = newBuyer("o04-newest");
        check("O04 the newest users come first: a person who just registered is on the first page without searching", containsEmail(get("/operations/users?size=20", admin()), newest.email()));
        check("O04 the filters combine: status and role", get("/operations/users?q=" + prefix + "&status=DISABLED", admin()).size() == 0 && get("/operations/users?q=" + prefix + "&role=SELLER", admin()).size() == 0
            && get("/operations/users?q=" + prefix + "&role=BUYER&size=100", admin()).size() == 100);
        check("O04 staff without USER.LIST and buyers are refused, bad paging is a validation error", raw("GET", "/operations/users", newest.token(), null, null, null).status() == 403 && raw("GET", "/operations/users?size=1000", admin(), null, null, null).status() == 422);
    }

    @Test
    void o04OrdersAreFilteredAndPagedWithNothingLost() {
        var seller = newSeller("o04-seller");
        var buyer = newBuyer("o04-buyer");
        var p = product(seller.token(), category(), "o04-order", 20);
        Set<String> created = new HashSet<>();
        for (int i = 0; i < 12; i++) created.add(checkout(buyer.token(), p.id()).id());
        paid(buyer.token(), support(), checkout(buyer.token(), p.id()).id());
        Set<String> seen = new HashSet<>();
        for (int page = 0; page < 6; page++) {
            JsonNode batch = get("/orders?view=buy&size=5&page=" + page, buyer.token());
            for (JsonNode o : batch) seen.add(o.path("id").asString());
            if (batch.size() < 5) break;
        }
        check("O04 13 orders are all reachable in pages of 5", seen.containsAll(created) && seen.size() == 13);
        check("O04 the title search finds them, a different word finds none", get("/orders?view=buy&q=Acceptance%20o04-order&size=100", buyer.token()).size() == 13 && get("/orders?view=buy&q=khong-co-hang-nay&size=100", buyer.token()).size() == 0);
        check("O04 the status filter works", get("/orders?view=buy&status=PAID", buyer.token()).size() == 1 && get("/orders?view=buy&status=AWAITING_PAYMENT&size=100", buyer.token()).size() == 12);
        check("O04 the seller sees the same orders from their side, another buyer sees none", get("/orders?view=sell&size=100", seller.token()).size() == 13 && get("/orders?view=buy", newBuyer("o04-other").token()).size() == 0);
        check("O04 only an Admin (ORDER.VIEW_ALL) may list every order, staff may not", raw("GET", "/orders?view=operations", support(), null, null, null).status() == 403 && raw("GET", "/orders?view=operations", buyer.token(), null, null, null).status() == 403);
        JsonNode all = get("/orders?view=operations&q=" + buyer.email() + "&size=100", admin());
        check("O04 the Admin finds a person's orders by their e-mail", all.size() == 13);
        check("O04 invalid filters are rejected", raw("GET", "/orders?view=buy&status=NOPE", buyer.token(), null, null, null).status() == 422 && raw("GET", "/orders?view=buy&size=0", buyer.token(), null, null, null).status() == 422);
    }

    @Test
    void o04ExceptionQueueListsEachOrderOnceEvenWithManyAttempts() {
        var seller = newSeller("o04e-seller");
        var buyer = newBuyer("o04e-buyer");
        Set<String> flagged = new HashSet<>();
        for (int i = 0; i < 4; i++) {
            var p = product(seller.token(), category(), "o04e-" + i, 2);
            Placed order = checkout(buyer.token(), p.id());
            JsonNode a = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
            post("/demo/payments/" + a.path("id").asString() + "/events", support(), of("outcome", "FAILED"));
            JsonNode b = post("/orders/" + order.id() + "/payments", buyer.token(), null, key());
            post("/demo/payments/" + a.path("id").asString() + "/events", support(), of("outcome", "SUCCEEDED"));
            post("/demo/payments/" + b.path("id").asString() + "/events", support(), of("outcome", "UNKNOWN"));
            flagged.add(order.id());
        }
        Set<String> seen = new HashSet<>();
        int rows = 0;
        for (int page = 0; page < 40; page++) {
            JsonNode batch = get("/operations/exceptions?size=3&page=" + page, support());
            if (batch.size() == 0) break;
            for (JsonNode e : batch) { rows++; seen.add(e.path("id").asString()); }
        }
        check("O04 every flagged order appears, and each appears exactly once however many attempts it has", seen.containsAll(flagged) && rows == seen.size());
        JsonNode one = null;
        for (JsonNode e : get("/operations/exceptions?size=200", support())) if (e.path("id").asString().equals(flagged.iterator().next())) one = e;
        check("O04 the unclear attempt is the one shown for the order", one != null && one.path("payment_status").asString().equals("UNKNOWN") && one.path("payment_review_status").asString().equals("REQUIRED"));
        check("O04 buyers cannot read the queue", raw("GET", "/operations/exceptions", buyer.token(), null, null, null).status() == 403);
    }

    @Test
    void o04AuditAndAuctionListsPageAndFilter() {
        var seller = newSeller("o04a-seller");
        for (int i = 0; i < 3; i++) post("/seller/auctions", seller.token(), of("productId", auctionProduct(seller.token(), category(), "o04a-" + i, 1).id(), "startingPrice", "100000", "increment", "10000", "eventId", event(60, 600)), key());
        JsonNode first = get("/operations/audit?size=5&page=0", admin()), second = get("/operations/audit?size=5&page=1", admin());
        check("O04 audit pages hold 5 entries each and do not overlap", first.size() == 5 && second.size() == 5 && !first.get(0).path("id").asString().equals(second.get(0).path("id").asString()));
        JsonNode payments = get("/operations/audit?action=PAYMENT.&size=100", admin());
        boolean onlyPayments = payments.size() > 0;
        for (JsonNode e : payments) if (!e.path("action").asString().startsWith("PAYMENT.")) onlyPayments = false;
        check("O04 the audit action prefix filter returns only matching entries", onlyPayments);
        check("O04 the audit text search finds an entry by its details", get("/operations/audit?q=" + seller.id() + "&size=100", admin()).size() >= 1);
        check("O04 audit is Admin only", raw("GET", "/operations/audit", support(), null, null, null).status() == 403);
        JsonNode listed = get("/auctions?size=2&page=0", null);
        check("O04 the public auction list pages and filters", listed.size() <= 2 && get("/auctions?status=ACTIVE&size=100", null).toString().indexOf("\"status\":\"SCHEDULED\"") < 0 && raw("GET", "/auctions?status=NOPE", null, null, null, null).status() == 422);
    }

    private static boolean containsEmail(JsonNode users, String email) {
        for (JsonNode u : users) if (u.path("email").asString().equals(email)) return true;
        return false;
    }
}
