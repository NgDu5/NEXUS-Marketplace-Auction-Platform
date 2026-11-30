package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.CapturedMail;
import com.group04.platform.support.NexusScenario;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;

/**
 * When the administrator moves a common auction day, everyone hears about it on three channels that do not wait for each other: a notification for every active user, an e-mail for each user with a real address
 * (queued, then sent by a job, retried when the mail server fails) and a line in the running banner that anyone can read until it expires.
 */
@TestPropertySource(properties = "nexus.announcements.mail-every-seconds=1")
class AnnouncementsTest extends NexusScenario {
    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");

    private String dayEvent(LocalDate day) {
        Instant start = day.atStartOfDay(VN).toInstant();
        return jdbc.queryForObject("insert into auction_events(slot_key,kind,starts_at,base_ends_at) values(?,?,?,?) returning id::text", String.class,
            "WED-ann-" + UUID.randomUUID().toString().substring(0, 12), "WEDNESDAY", Timestamp.from(start), Timestamp.from(start.plus(Duration.ofHours(24))));
    }

    private Resp move(String token, String event, Object date, Object reason) {
        var body = new LinkedHashMap<String, Object>();
        body.put("date", date); body.put("reason", reason);
        return raw("POST", "/operations/auction-events/" + event + "/move", token, body, null, null);
    }

    private long notifications(String token, String kind) {
        return get("/me/notifications?size=100", token).valueStream().filter(n -> n.path("kind").asString().equals(kind)).count();
    }

    @Test
    void movingAnAuctionDayTellsEveryoneOnThreeChannels() {
        var seller = newSeller("an1-seller");
        var buyer = newBuyer("an1-buyer");
        var bystander = newBuyer("an1-bystander");
        // the demo accounts use the reserved ".invalid" domain, which no mail server accepts and the platform does not try; one buyer gets an address that can receive mail
        String address = "an1-" + run + "@mail.example.com";
        exec("update users set email='" + address + "' where id='" + buyer.id() + "'");
        LocalDate day = LocalDate.now(VN).plusDays(96), target = day.plusDays(2);
        String event = dayEvent(day);
        var p = auctionProduct(seller.token(), category(), "an1", 1);
        String lot = post("/seller/auctions", seller.token(), of("productId", p.id(), "eventId", event, "startingPrice", "100000", "increment", "10000"), key()).path("id").asString();
        post("/seller/auctions/" + lot + "/schedule", seller.token(), null);

        Resp moved = move(admin(), event, target.toString(), "Dời vì nghỉ lễ của sàn");
        check("AN01 the admin moves the day", moved.status() == 200, moved.status() + " " + moved.body());

        JsonNode lines = get("/announcements", null);
        JsonNode mine = lines.valueStream().filter(a -> a.path("message").asString().contains("Dời vì nghỉ lễ của sàn")).findFirst().orElse(null);
        check("AN02 the running banner, readable without logging in, says which day it moved from and to and why", mine != null && mine.path("message").asString().contains("đổi phiên đấu giá từ") && mine.path("message").asString().contains(" sang ")
            && mine.path("message").asString().contains("Dời vì nghỉ lễ của sàn") && mine.path("kind").asString().equals("AUCTION_EVENT_MOVED"), lines.toString());
        check("AN03 the line lasts a week", mine != null && Duration.between(Instant.parse(mine.path("created_at").asString()), Instant.parse(mine.path("expires_at").asString())).toMinutes() >= 7 * 24 * 60 - 1);

        check("AN04 every kind of user gets a notification: the buyer, the one who did nothing, the support and the admin", notifications(buyer.token(), "AUCTION_EVENT_MOVED") == 1 && notifications(bystander.token(), "AUCTION_EVENT_MOVED") == 1
            && notifications(support(), "AUCTION_EVENT_MOVED") == 1 && notifications(admin(), "AUCTION_EVENT_MOVED") == 1);
        check("AN05 the seller whose lot moved has the one specific notification and is not told twice", notifications(seller.token(), "AUCTION_EVENT_MOVED") == 1
            && get("/me/notifications?size=100", seller.token()).valueStream().anyMatch(n -> n.path("body").asString().contains("Sản phẩm của bạn")));

        // the mail channel: queued by the move, sent by the job a moment later
        for (int i = 0; i < 40 && sql("select count(*) from mail_outbox where user_id='" + buyer.id() + "' and state='SENT'").equals("0"); i++) sleep(500);
        check("AN06 the buyer with a real address is mailed over the mail sender, with the days and the reason", CapturedMail.SENT.stream().anyMatch(m -> m.to().equals(address) && m.subject().startsWith("Phiên đấu giá đã dời sang")
            && m.body().contains("đổi phiên đấu giá từ") && m.body().contains("Dời vì nghỉ lễ của sàn")));
        check("AN07 it is recorded as sent once, and a sent mail can never change again", sql("select count(*) from mail_outbox where user_id='" + buyer.id() + "' and state='SENT' and sent_at is not null").equals("1")
            && rejected("update mail_outbox set state='FAILED' where user_id='" + buyer.id() + "'"));
        check("AN08 an address in the reserved .invalid domain is never mailed", CapturedMail.SENT.stream().noneMatch(m -> m.to().endsWith(".invalid") && m.subject().startsWith("Phiên đấu giá đã dời sang"))
            && sql("select count(*) from mail_outbox where to_email like '%.invalid'").equals("0"));
        sleep(2500);
        check("AN09 the job does not send the same mail twice", CapturedMail.SENT.stream().filter(m -> m.to().equals(address) && m.subject().startsWith("Phiên đấu giá đã dời sang")).count() == 1);
    }

    @Test
    void theAnnouncementsAreKeptAndOnlyTheCurrentOnesAreShown() {
        String old = "Thông báo cũ hết hạn " + run;
        jdbc.update("insert into announcements(kind,message,expires_at) values('AUCTION_EVENT_MOVED',?,clock_timestamp()+interval '2 seconds')", old);
        check("AN10 a line is shown until it expires", get("/announcements", null).valueStream().anyMatch(a -> a.path("message").asString().equals(old)));
        sleep(2600);
        check("AN11 and is gone from the banner afterwards, but is still on record", get("/announcements", null).valueStream().noneMatch(a -> a.path("message").asString().equals(old))
            && sql("select count(*) from announcements where message='" + old + "'").equals("1"));
        check("AN12 an announcement cannot be rewritten or erased", rejected("update announcements set message='đổi' where message='" + old + "'") && rejected("delete from announcements where message='" + old + "'"));
        check("AN13 a made-up kind, a line too short and a line that has already expired are refused by the database", rejected("insert into announcements(kind,message,expires_at) values('MADE_UP','một dòng đủ dài',clock_timestamp()+interval '1 day')")
            && rejected("insert into announcements(kind,message,expires_at) values('AUCTION_EVENT_MOVED','ab',clock_timestamp()+interval '1 day')")
            && rejected("insert into announcements(kind,message,expires_at) values('AUCTION_EVENT_MOVED','một dòng đủ dài',clock_timestamp()-interval '1 day')"));
    }

    @Test
    void aFailingMailServerIsRetriedAndThenGivenUpOnWithoutTouchingAnythingElse() {
        var buyer = newBuyer("an3-buyer");
        UUID announcement = jdbc.queryForObject("insert into announcements(kind,message,expires_at) values('AUCTION_EVENT_MOVED','Thử gửi lại thư khi máy chủ lỗi',clock_timestamp()+interval '1 day') returning id", UUID.class);
        // the test mail sender refuses every address with "fail-mail" in it
        String again = "an3-fail-mail-" + run + "@mail.example.com";
        UUID first = jdbc.queryForObject("insert into mail_outbox(announcement_id,user_id,to_email,subject,body) values(?,?,?,?,?) returning id", UUID.class, announcement, UUID.fromString(buyer.id()), again, "thử", "thử");
        for (int i = 0; i < 30 && sql("select attempts from mail_outbox where id='" + first + "'").equals("0"); i++) sleep(500);
        check("AN20 a failed mail is not sent, is still waiting, and its next try is later (not at once)", sql("select state||':'||attempts from mail_outbox where id='" + first + "'").equals("PENDING:1")
            && sql("select (next_attempt_at>clock_timestamp()+interval '30 seconds')::text from mail_outbox where id='" + first + "'").equals("true") && CapturedMail.SENT.stream().noneMatch(m -> m.to().equals(again)));

        var last = newBuyer("an3-last");
        UUID announcement2 = jdbc.queryForObject("insert into announcements(kind,message,expires_at) values('AUCTION_EVENT_MOVED','Thử bỏ cuộc sau lần cuối',clock_timestamp()+interval '1 day') returning id", UUID.class);
        UUID second = jdbc.queryForObject("insert into mail_outbox(announcement_id,user_id,to_email,subject,body,attempts) values(?,?,?,?,?,3) returning id", UUID.class, announcement2, UUID.fromString(last.id()), "an3-fail-mail-b-" + run + "@mail.example.com", "thử", "thử");
        for (int i = 0; i < 30 && sql("select state from mail_outbox where id='" + second + "'").equals("PENDING"); i++) sleep(500);
        check("AN21 on its last attempt a failing mail is given up on, and stays given up on", sql("select state||':'||attempts from mail_outbox where id='" + second + "'").equals("FAILED:4") && rejected("update mail_outbox set state='SENT', sent_at=clock_timestamp() where id='" + second + "'"));
        check("AN22 the other channels are unaffected: the line is still in the banner", get("/announcements", null).valueStream().anyMatch(a -> a.path("message").asString().contains("Thử gửi lại thư khi máy chủ lỗi")));
    }
}
