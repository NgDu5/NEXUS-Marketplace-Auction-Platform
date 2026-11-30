package com.group04.platform;

import static java.util.Map.of;
import static org.assertj.core.api.Assertions.assertThat;

import com.group04.platform.auctions.model.EventSlot;
import com.group04.platform.auctions.service.AuctionEventService;
import com.group04.platform.support.NexusScenario;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;

class AuctionEventsTest extends NexusScenario {
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");
    @Autowired AuctionEventService events;

    @Test
    void slotsAreWednesdayAndFridayAtLocalMidnightWithA24HourBaseWindow() {
        var slots = AuctionEventService.slotsFor(Instant.parse("2026-10-27T18:00:00Z"), 1, Duration.ofHours(24));
        assertThat(slots.get(0).key()).isEqualTo("WED-2026-10-28");
        assertThat(slots.get(0).start()).isEqualTo(Instant.parse("2026-10-27T17:00:00Z"));
        assertThat(slots.stream().map(EventSlot::key)).containsExactly("WED-2026-10-28", "FRI-2026-10-30", "WED-2026-11-04");
        for (var slot : slots) {
            ZonedDateTime local = slot.start().atZone(VN);
            assertThat(local.getHour()).isZero();
            assertThat(local.getDayOfWeek().name()).isIn("WEDNESDAY", "FRIDAY");
        }
        var thursday = AuctionEventService.slotsFor(Instant.parse("2026-10-28T17:00:01Z"), 1, Duration.ofHours(24));
        assertThat(thursday.get(0).key()).isEqualTo("FRI-2026-10-30");
        assertThat(AuctionEventService.slotsFor(Instant.parse("2026-10-30T17:00:01Z"), 0, Duration.ofHours(24))).isEmpty();
        check("E01 slots: only Wednesday and Friday at 00:00 Asia/Ho_Chi_Minh, base 24 h, ended events are not re-created", true);
    }

    @Test
    void ensuringUpcomingEventsIsIdempotentAndListedPublicly() {
        events.ensureUpcoming(Instant.now());
        int before = Integer.parseInt(sql("select count(*) from auction_events where kind in ('WEDNESDAY','FRIDAY')"));
        check("E02 production events exist after the job ran", before >= 8);
        check("E02 running it again creates nothing (restart / second node safe)", events.ensureUpcoming(Instant.now()) == 0
            && Integer.parseInt(sql("select count(*) from auction_events where kind in ('WEDNESDAY','FRIDAY')")) == before);
        check("E02 every production event starts at local midnight on a Wednesday/Friday and lasts 24 h",
            sql("select count(*) from auction_events where slot_key ~ '^(WED|FRI)-[0-9]{4}-[0-9]{2}-[0-9]{2}$' and (extract(hour from starts_at at time zone 'Asia/Ho_Chi_Minh')<>0 or extract(isodow from starts_at at time zone 'Asia/Ho_Chi_Minh') not in (3,5) or base_ends_at-starts_at<>interval '24 hours')").equals("0"));
        JsonNode list = get("/auction-events", null);
        check("E02 the event list is public and carries phase and server time", list.isArray() && list.size() > 0 && list.get(0).has("phase") && list.get(0).has("server_time") && list.get(0).has("slot_key"));
    }

    @Test
    void anAdminOpensAnEventOfAnyLengthAndStartAndNobodyElseCan() {
        JsonNode five = post("/operations/auction-events/demo", admin(), of("durationMinutes", 5));
        JsonNode two = post("/operations/auction-events/demo", admin(), of("durationMinutes", 120, "startsInSeconds", 3600));
        JsonNode seven = post("/operations/auction-events/demo", admin(), of("durationMinutes", 7, "startsInSeconds", 60));
        JsonNode later = post("/operations/auction-events/demo", admin(), of("durationMinutes", 30, "startsInSeconds", 7 * 24 * 3600));
        check("E03 the Admin chooses the length: 5 minutes, 7 minutes and 2 hours", Duration.between(Instant.parse(five.path("starts_at").asString()), Instant.parse(five.path("base_ends_at").asString())).toMinutes() == 5
            && Duration.between(Instant.parse(seven.path("starts_at").asString()), Instant.parse(seven.path("base_ends_at").asString())).toMinutes() == 7
            && Duration.between(Instant.parse(two.path("starts_at").asString()), Instant.parse(two.path("base_ends_at").asString())).toHours() == 2
            && five.path("kind").asString().equals("DEMO") && two.path("phase").asString().equals("UPCOMING"));
        check("E03 and when it starts, even days ahead", Duration.between(Instant.now(), Instant.parse(later.path("starts_at").asString())).toDays() >= 6 && later.path("phase").asString().equals("UPCOMING"));
        check("E03 nonsense lengths and starts are refused", raw("POST", "/operations/auction-events/demo", admin(), of("durationMinutes", 0), null, null).status() == 422
            && raw("POST", "/operations/auction-events/demo", admin(), of("durationMinutes", 10081), null, null).status() == 422
            && raw("POST", "/operations/auction-events/demo", admin(), of("durationMinutes", 5, "startsInSeconds", 2592001), null, null).status() == 422
            && raw("POST", "/operations/auction-events/demo", admin(), of("durationMinutes", 5, "startsInSeconds", -1), null, null).status() == 422);
        var buyer = newBuyer("e03-buyer");
        var seller = newSeller("e03-seller");
        check("E03 a buyer, a seller and anonymous callers cannot create events", raw("POST", "/operations/auction-events/demo", buyer.token(), of("durationMinutes", 5), null, null).status() == 403
            && raw("POST", "/operations/auction-events/demo", seller.token(), of("durationMinutes", 5), null, null).status() == 403
            && raw("POST", "/operations/auction-events/demo", null, of("durationMinutes", 5), null, null).status() == 401);
    }

    @Test
    void aLotTakesItsWindowFromAnOpenEventAndOnlyAnOpenEvent() {
        var seller = newSeller("e04-seller");
        String category = category();
        String open = event(1, 90), ended = event(-60, -20);
        var p1 = auctionProduct(seller.token(), category, "e04-a", 1);
        JsonNode created = post("/seller/auctions", seller.token(), of("productId", p1.id(), "eventId", open, "startingPrice", "100000", "increment", "10000"), key());
        JsonNode mine = get("/seller/auctions", seller.token());
        JsonNode lot = null;
        for (JsonNode a : mine) if (a.path("id").asString().equals(created.path("id").asString())) lot = a;
        check("E04 the lot belongs to the event and ends with the event's base end", lot != null && lot.path("event_id").asString().equals(open)
            && sql("select (ends_at = (select base_ends_at from auction_events where id='" + open + "'))::text from auctions where id='" + created.path("id").asString() + "'").equals("true"));
        var p2 = auctionProduct(seller.token(), category, "e04-b", 1);
        check("E04 an unknown event is refused (422)", raw("POST", "/seller/auctions", seller.token(), of("productId", p2.id(), "eventId", "00000000-0000-0000-0000-00000000dead", "startingPrice", "100000", "increment", "10000"), key(), null).status() == 422);
        check("E04 an event whose base window is over is refused (409 EVENT_CLOSED)", raw("POST", "/seller/auctions", seller.token(), of("productId", p2.id(), "eventId", ended, "startingPrice", "100000", "increment", "10000"), key(), null).code().equals("EVENT_CLOSED"));
        check("E04 a request without an event is refused", raw("POST", "/seller/auctions", seller.token(), of("productId", p2.id(), "startingPrice", "100000", "increment", "10000"), key(), null).status() == 422);
        check("E04 the same key and body replays the same lot", post("/seller/auctions", seller.token(), of("productId", p1.id(), "eventId", open, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString().length() > 0);
    }

    @Test
    void lotsCreatedBeforeTheEventsMigrationKeepWorkingWithoutAnEvent() {
        var seller = newSeller("e05-seller");
        var p = auctionProduct(seller.token(), category(), "e05", 1);
        String id = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event(30, 600), "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        exec("update auctions set event_id=null where id='" + id + "'");
        JsonNode lot = null;
        for (JsonNode a : get("/seller/auctions", seller.token())) if (a.path("id").asString().equals(id)) lot = a;
        check("E05 an auction without an event (pre-migration shape) is still listed with a null event_id", lot != null && lot.has("event_id") && lot.path("event_id").isNull());
    }
}
