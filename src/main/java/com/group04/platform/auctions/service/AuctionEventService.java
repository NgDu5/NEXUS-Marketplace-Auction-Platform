package com.group04.platform.auctions.service;

import com.group04.platform.auctions.dto.AuctionEventDtos.DemoRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.MonthRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.MonthResult;
import com.group04.platform.auctions.dto.AuctionEventDtos.MoveRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.Event;
import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.auctions.model.EventSlot;
import com.group04.platform.auctions.repository.AuctionEventRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class AuctionEventService {
    public static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final AuctionEventRepository events;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;
    private final int monthsAhead;
    private final Notifier notifier;
    private final com.group04.platform.notifications.service.Announcements announcements;
    private final Duration baseDuration;
    private final boolean demoEnabled;
    private final AtomicReference<Instant> lastEnsure = new AtomicReference<>(Instant.EPOCH);
    private final com.group04.platform.orders.service.SellerProgramService program;
    private final long exposureSeconds;

    AuctionEventService(AuctionEventRepository events, Access access, AuditLog audit, RequestValidator validator, @Value("${nexus.auction.event-months-ahead:2}") int monthsAhead,
                        @Value("${nexus.auction.base-duration-hours:24}") int baseHours, @Value("${nexus.auction.demo-events-enabled:true}") boolean demoEnabled,
                        com.group04.platform.orders.service.SellerProgramService program, @Value("${nexus.marketplace.day-event-min-exposure-minutes:360}") long exposureMinutes, Notifier notifier, com.group04.platform.notifications.service.Announcements announcements) {
        this.program = program; this.notifier = notifier; this.announcements = announcements; this.exposureSeconds = exposureMinutes * 60;
        this.events = events; this.access = access; this.audit = audit; this.validator = validator;
        this.monthsAhead = monthsAhead; this.baseDuration = Duration.ofHours(baseHours); this.demoEnabled = demoEnabled;
    }

    public List<Event> list() { return events.visible(2, 50); }

    public static final int MAX_LOTS_PER_SELLER = 3;

    public List<com.group04.platform.auctions.dto.AuctionEventDtos.Quota> myQuota() {
        UUID seller = access.require("AUCTION.CREATE").id();
        return events.quotaOf(seller, program.limitsOf(seller).slots());
    }

    public AuctionEventRecord requireOpen(UUID eventId, Instant now) {
        AuctionEventRecord event = events.find(eventId);
        if (event == null) throw Failure.invalid("Phiên chung không tồn tại.");
        if (!now.isBefore(event.baseEndsAt().minusSeconds(10))) throw Failure.conflict("EVENT_CLOSED", "Phiên chung này đã hết giờ nhận sản phẩm.");
        return event;
    }

    public AuctionEventRecord find(UUID eventId) { return events.find(eventId); }

    /** The next event, after {@code except}, where a relisted lot still gets its minimum exposure. */
    public AuctionEventRecord nextOpen(UUID except) { return events.nextOpen(except, exposureSeconds); }

    public static List<EventSlot> slotsFor(Instant now, int weeksAhead, Duration baseDuration) {
        LocalDate today = now.atZone(ZONE).toLocalDate();
        return slotsBetween(today, today.plusDays(weeksAhead * 7L), now, baseDuration);
    }

    /** The Wednesday and Friday events of one month that have not ended yet. */
    public static List<EventSlot> slotsForMonth(YearMonth month, Instant now, Duration baseDuration) {
        return slotsBetween(month.atDay(1), month.atEndOfMonth(), now, baseDuration);
    }

    private static List<EventSlot> slotsBetween(LocalDate first, LocalDate last, Instant now, Duration baseDuration) {
        var out = new ArrayList<EventSlot>();
        for (LocalDate day = first; !day.isAfter(last); day = day.plusDays(1)) {
            DayOfWeek dow = day.getDayOfWeek();
            if (dow != DayOfWeek.WEDNESDAY && dow != DayOfWeek.FRIDAY) continue;
            Instant start = day.atStartOfDay(ZONE).toInstant();
            if (!start.plus(baseDuration).isAfter(now)) continue;
            out.add(new EventSlot((dow == DayOfWeek.WEDNESDAY ? "WED-" : "FRI-") + day, dow == DayOfWeek.WEDNESDAY ? "WEDNESDAY" : "FRIDAY", start));
        }
        return out;
    }

    public int ensureUpcoming() {
        Instant now = Instant.now();
        Instant last = lastEnsure.get();
        if (now.isBefore(last.plusSeconds(600)) || !lastEnsure.compareAndSet(last, now)) return 0;
        return ensureUpcoming(now);
    }

    @Transactional
    public int ensureUpcoming(Instant now) {
        int created = 0;
        YearMonth first = YearMonth.from(now.atZone(ZONE));
        for (int m = 0; m < monthsAhead; m++) created += open(slotsForMonth(first.plusMonths(m), now, baseDuration));
        return created;
    }

    private int open(List<EventSlot> slots) {
        int created = 0;
        for (EventSlot slot : slots) if (events.insertIfAbsent(slot.key(), slot.kind(), slot.start(), slot.start().plus(baseDuration))) created++;
        return created;
    }

    private static final Map<DayOfWeek, String> WEEKDAY = Map.of(DayOfWeek.MONDAY, "thứ Hai", DayOfWeek.TUESDAY, "thứ Ba", DayOfWeek.WEDNESDAY, "thứ Tư", DayOfWeek.THURSDAY, "thứ Năm",
        DayOfWeek.FRIDAY, "thứ Sáu", DayOfWeek.SATURDAY, "thứ Bảy", DayOfWeek.SUNDAY, "Chủ nhật");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private static String describe(Instant start) {
        var local = start.atZone(ZONE);
        return WEEKDAY.get(local.getDayOfWeek()) + " " + DAY.format(local);
    }

    /** The admin opens the Wednesday and Friday events of a whole month at once and every seller is told the dates. Events that already exist are left as they are. */
    @Transactional
    public MonthResult openMonth(MonthRequest req) {
        var actor = access.writing("AUCTION.SUSPEND");
        validator.check(req);
        YearMonth month = YearMonth.of(req.year(), req.month()), now = YearMonth.now(ZONE);
        if (month.isBefore(now) || month.isAfter(now.plusMonths(6))) throw Failure.invalid("Chỉ mở lịch từ tháng này đến 6 tháng tới.");
        var slots = slotsForMonth(month, Instant.now(), baseDuration);
        if (slots.isEmpty()) throw Failure.conflict("MONTH_PASSED", "Tháng này không còn ngày nào để mở phiên.");
        var fresh = new ArrayList<EventSlot>();
        for (EventSlot slot : slots) if (events.insertIfAbsent(slot.key(), slot.kind(), slot.start(), slot.start().plus(baseDuration))) fresh.add(slot);
        audit.record("auction-month:" + month + ":" + UUID.randomUUID(), actor.id(), "AUCTION_EVENT.MONTH_OPENED", month + ": " + fresh.size() + " new of " + slots.size());
        if (!fresh.isEmpty()) {
            String days = String.join("; ", fresh.stream().map(x -> describe(x.start())).toList());
            String key = "auction-month:" + month + ":" + Integer.toHexString(days.hashCode()) + ":";
            for (UUID seller : events.sellerIds())
                notifier.notify(seller, "AUCTION_CALENDAR", "AUCTION_EVENT", null, "Lịch phiên đấu giá tháng " + month.getMonthValue() + "/" + month.getYear(), "Các phiên chung đã mở nhận sản phẩm: " + days + ". Mỗi phiên kéo dài 24 giờ kể từ 00:00.", key + seller);
        }
        return new MonthResult(month.toString(), fresh.size(), slots.size(), events.visible(2, 100));
    }

    /** The admin moves an event that has not started to another day (same time of day, same length). Lots already in it move with it and their sellers are told. */
    @Transactional
    public Event move(UUID id, MoveRequest req) {
        var actor = access.writing("AUCTION.SUSPEND");
        validator.check(req);
        AuctionEventRecord event = events.find(id);
        if (event == null) throw Failure.missing();
        if (event.kind().equals("DEMO")) throw Failure.conflict("EVENT_NOT_MOVABLE", "Phiên demo do admin tạo theo giờ, không dời theo ngày.");
        Instant now = Instant.now();
        if (!event.startsAt().isAfter(now)) throw Failure.conflict("EVENT_STARTED", "Phiên đã bắt đầu hoặc đã kết thúc, không thể dời ngày.");
        LocalDate date;
        try { date = LocalDate.parse(req.date()); } catch (java.time.DateTimeException e) { throw Failure.invalid("Ngày mới không hợp lệ (dạng năm-tháng-ngày)."); }
        if (date.isAfter(LocalDate.now(ZONE).plusDays(120))) throw Failure.invalid("Chỉ dời tới tối đa 120 ngày tới.");
        Instant start = date.atTime(event.startsAt().atZone(ZONE).toLocalTime()).atZone(ZONE).toInstant();
        if (start.equals(event.startsAt())) throw Failure.invalid("Phiên đã diễn ra vào ngày này.");
        if (!start.isAfter(now.plus(Duration.ofHours(1)))) throw Failure.invalid("Ngày mới phải cách hiện tại ít nhất 1 giờ.");
        if (events.otherDayEventOn(date, id) > 0) throw Failure.conflict("EVENT_DATE_TAKEN", "Ngày " + DAY.format(date) + " đã có một phiên chung khác.");
        String reason = req.reason().strip();
        if (reason.length() < 5) throw Failure.invalid("Lý do từ 5 đến 300 ký tự.");
        var sellers = events.sellersWithLots(id);
        int moved = events.move(id, start, actor.id(), reason);
        audit.record("auction-event-move:" + UUID.randomUUID(), actor.id(), "AUCTION_EVENT.MOVED", id + " " + event.startsAt() + " -> " + start + " (" + moved + " lots): " + reason);
        for (UUID seller : sellers)
            notifier.notify(seller, "AUCTION_EVENT_MOVED", "AUCTION_EVENT", id, "Phiên đấu giá đã dời sang " + describe(start), "Phiên chung " + describe(event.startsAt()) + " được dời sang " + describe(start) + ". Sản phẩm của bạn trong phiên vẫn giữ nguyên và chạy theo lịch mới. Lý do: " + reason,
                "auction-event-move:" + id + ":" + start.getEpochSecond() + ":" + seller);
        // Everyone else hears about it on three channels: a notification, an e-mail (queued, sent by a job over SMTP) and the running banner. The sellers above already have a notification about their own lots.
        String line = "Quản trị viên đã đổi phiên đấu giá từ " + describe(event.startsAt()) + " sang " + describe(start) + ".";
        announcements.publish("AUCTION_EVENT_MOVED", "AUCTION_EVENT", id, actor.id(), "Phiên đấu giá đã dời sang " + describe(start),
            line + " Lý do: " + reason, line + "\n\nLý do: " + reason + "\n\nCác sản phẩm trong phiên giữ nguyên và chạy theo lịch mới. Xem lịch phiên đấu giá trên Nexus để biết chi tiết.",
            Duration.ofDays(7), "auction-event-move-all:" + id + ":" + start.getEpochSecond(), sellers);
        return events.visible(0, 200).stream().filter(e -> e.id().equals(id)).findFirst().orElseThrow();
    }

    @Transactional
    public Event createDemo(DemoRequest req) {
        var actor = access.writing("AUCTION.SUSPEND");
        if (!demoEnabled) throw Failure.conflict("DEMO_EVENTS_DISABLED", "Môi trường này không bật phiên chung demo.");
        validator.check(req);
        int minutes = req.durationMinutes() == null ? 5 : req.durationMinutes();
        Instant start = Instant.now().plusSeconds(req.startsInSeconds() == null ? 0 : req.startsInSeconds());
        String key = "DEMO-" + UUID.randomUUID().toString().substring(0, 8);
        events.insertIfAbsent(key, "DEMO", start, start.plus(Duration.ofMinutes(minutes)));
        AuctionEventRecord row = events.bySlot(key);
        audit.record("auction-event:" + row.id(), actor.id(), "AUCTION_EVENT.DEMO_CREATED", minutes + " minute demo event");
        return events.visible(0, 200).stream().filter(e -> e.id().equals(row.id())).findFirst().orElseThrow();
    }
}
