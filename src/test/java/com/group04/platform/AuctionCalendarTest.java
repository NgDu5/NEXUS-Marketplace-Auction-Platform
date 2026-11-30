package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** The auction calendar: the admin opens a whole month at once (sellers are told the dates) and can move an event that has not started to another day. */
class AuctionCalendarTest extends NexusScenario {
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");

    private String dayEvent(LocalDate day, String kind) {
        Instant start = day.atStartOfDay(VN).toInstant();
        return jdbc.queryForObject("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,?,?,?) returning id::text", String.class,
            (kind.equals("FRIDAY") ? "FRI-" : "WED-") + "cal-" + UUID.randomUUID().toString().substring(0, 12), kind, Timestamp.from(start), Timestamp.from(start.plus(Duration.ofHours(24))));
    }

    private Resp move(String token, String event, Object date, Object reason) {
        var body = new java.util.LinkedHashMap<String, Object>();
        body.put("date", date); body.put("reason", reason);
        return raw("POST", "/operations/auction-events/" + event + "/move", token, body, null, null);
    }

    @Test
    void theAdminOpensAWholeMonthAndEverySellerIsToldTheDates() {
        var seller = newSeller("cal1-seller");
        YearMonth month = YearMonth.now(VN).plusMonths(4);
        Resp first = raw("POST", "/operations/auction-events/month", admin(), of("year", month.getYear(), "month", month.getMonthValue()), null, null);
        int expected = 0;
        for (LocalDate d = month.atDay(1); !d.isAfter(month.atEndOfMonth()); d = d.plusDays(1)) if (d.getDayOfWeek().getValue() == 3 || d.getDayOfWeek().getValue() == 5) expected++;
        check("CAL01 opening a month creates every Wednesday and Friday of it", first.status() == 200 && first.body().path("created").asInt() == expected && first.body().path("total").asInt() == expected,
            first.status() + " " + first.body());
        check("CAL01 the events are in the database at local midnight with a 24 hour window", sql("select count(*) from auction_events where slot_key ~ '^(WED|FRI)-" + month + "' and extract(hour from starts_at at time zone 'Asia/Ho_Chi_Minh')=0 and base_ends_at-starts_at=interval '24 hours'").equals(String.valueOf(expected)));
        check("CAL02 opening the same month again creates nothing", raw("POST", "/operations/auction-events/month", admin(), of("year", month.getYear(), "month", month.getMonthValue()), null, null).body().path("created").asInt() == 0);
        check("CAL03 a seller is told the dates of the month once", sql("select count(*) from notifications where user_id='" + seller.id() + "' and kind='AUCTION_CALENDAR'").equals("1")
            && sql("select body from notifications where user_id='" + seller.id() + "' and kind='AUCTION_CALENDAR'").contains("thứ"));
        YearMonth past = YearMonth.now(VN).minusMonths(1), far = YearMonth.now(VN).plusMonths(8);
        check("CAL04 a month in the past or more than six months ahead is refused", raw("POST", "/operations/auction-events/month", admin(), of("year", past.getYear(), "month", past.getMonthValue()), null, null).status() == 422
            && raw("POST", "/operations/auction-events/month", admin(), of("year", far.getYear(), "month", far.getMonthValue()), null, null).status() == 422
            && raw("POST", "/operations/auction-events/month", admin(), of("year", 2027, "month", 13), null, null).status() == 422);
        check("CAL05 only the admin opens a month", raw("POST", "/operations/auction-events/month", seller.token(), of("year", month.getYear(), "month", month.getMonthValue()), null, null).status() == 403
            && raw("POST", "/operations/auction-events/month", support(), of("year", month.getYear(), "month", month.getMonthValue()), null, null).status() == 403
            && raw("POST", "/operations/auction-events/month", null, of("year", month.getYear(), "month", month.getMonthValue()), null, null).status() == 401);
    }

    @Test
    void theAdminMovesAnEventThatHasNotStartedAndItsLotsMoveWithIt() {
        var seller = newSeller("cal2-seller");
        LocalDate day = LocalDate.now(VN).plusDays(68), target = day.plusDays(5);
        String event = dayEvent(day, "WEDNESDAY");
        var p = auctionProduct(seller.token(), category(), "cal2", 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);
        check("CAL10 the lot is scheduled at the start of its event", sql("select status from auctions where id='" + lot + "'").equals("SCHEDULED")
            && sql("select (starts_at = (select starts_at from auction_events where id='" + event + "'))::text from auctions where id='" + lot + "'").equals("true"));

        Resp ok = move(admin(), event, target.toString(), "Dời vì nghỉ lễ của sàn");
        JsonNode moved = ok.body();
        Instant newStart = target.atStartOfDay(VN).toInstant();
        check("CAL11 the admin moves the event to another day, same time of day and same length", ok.status() == 200 && Instant.parse(moved.path("starts_at").asString()).equals(newStart)
            && Duration.between(Instant.parse(moved.path("starts_at").asString()), Instant.parse(moved.path("base_ends_at").asString())).toHours() == 24, ok.status() + " " + ok.body());
        check("CAL11 the event remembers the day it was first on", Instant.parse(moved.path("moved_from").asString()).equals(day.atStartOfDay(VN).toInstant()));
        check("CAL12 the scheduled lot moved with it and is still scheduled with its hold", sql("select (extract(epoch from starts_at)::bigint=" + newStart.getEpochSecond() + " and extract(epoch from ends_at)::bigint=" + newStart.plus(Duration.ofHours(24)).getEpochSecond() + ")::text from auctions where id='" + lot + "'").equals("true")
            && sql("select status from auctions where id='" + lot + "'").equals("SCHEDULED"));
        check("CAL13 the move is written to the history with its reason and the number of lots", sql("select count(*) from auction_event_changes where event_id='" + event + "' and lots_moved=1 and reason like 'Dời vì nghỉ lễ%'").equals("1"));
        check("CAL14 the seller with a lot in the event is told", sql("select count(*) from notifications where user_id='" + seller.id() + "' and kind='AUCTION_EVENT_MOVED'").equals("1"));

        check("CAL15 nobody can change an event or the time of a scheduled lot by hand", rejected("update auction_events set starts_at=starts_at+interval '1 day', base_ends_at=base_ends_at+interval '1 day' where id='" + event + "'")
            && rejected("update auctions set starts_at=starts_at+interval '1 day', ends_at=ends_at+interval '1 day' where id='" + lot + "'") && rejected("delete from auction_events where id='" + event + "'")
            && rejected("update auction_events set kind='FRIDAY' where id='" + event + "'"));
    }

    @Test
    void aMoveIsRefusedWhenItWouldBreakARule() {
        LocalDate day = LocalDate.now(VN).plusDays(85);
        String event = dayEvent(day, "FRIDAY");
        String taken = dayEvent(day.plusDays(7), "WEDNESDAY");
        String demo = post("/operations/auction-events/demo", admin(), of("durationMinutes", 5, "startsInSeconds", 3600)).path("id").asString();
        String started = jdbc.queryForObject("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,?,clock_timestamp()-interval '1 hour',clock_timestamp()+interval '23 hours') returning id::text", String.class, "WED-cal-" + UUID.randomUUID().toString().substring(0, 12), "WEDNESDAY");
        var seller = newSeller("cal3-seller");
        check("CAL20 a day that already has a Wednesday/Friday event is refused (409)", move(admin(), event, day.plusDays(7).toString(), "Dời sang ngày đã có phiên").status() == 409);
        check("CAL20 an event that has started cannot be moved (409)", move(admin(), started, day.toString(), "Dời phiên đã bắt đầu").status() == 409);
        check("CAL20 an event the admin made by hand for a demo is not moved by day (409)", move(admin(), demo, day.toString(), "Dời phiên demo").status() == 409);
        check("CAL21 the same day, a past day, a day beyond 120 days and a bad date are refused (422)", move(admin(), event, day.toString(), "Giữ nguyên ngày").status() == 422
            && move(admin(), event, LocalDate.now(VN).minusDays(1).toString(), "Dời về quá khứ").status() == 422 && move(admin(), event, LocalDate.now(VN).plusDays(130).toString(), "Dời quá xa").status() == 422
            && move(admin(), event, "2026-13-45", "Ngày không hợp lệ").status() == 422 && move(admin(), event, "12/04/2026", "Sai dạng ngày").status() == 422);
        check("CAL22 a reason is required (at least five characters)", move(admin(), event, day.plusDays(1).toString(), "ok").status() == 422 && move(admin(), event, day.plusDays(1).toString(), "     x").status() == 422 && move(admin(), event, day.plusDays(1).toString(), null).status() == 422);
        check("CAL23 only the admin moves an event", move(seller.token(), event, day.plusDays(1).toString(), "Người bán không có quyền").status() == 403 && move(support(), event, day.plusDays(1).toString(), "Nhân viên hỗ trợ không có quyền").status() == 403
            && move(null, event, day.plusDays(1).toString(), "Không đăng nhập").status() == 401);
        check("CAL24 a refused move changes nothing", sql("select count(*) from auction_event_changes where event_id in ('" + event + "','" + taken + "','" + started + "','" + demo + "')").equals("0")
            && sql("select (extract(epoch from starts_at)::bigint=" + day.atStartOfDay(VN).toInstant().getEpochSecond() + ")::text from auction_events where id='" + event + "'").equals("true"));
    }
}
