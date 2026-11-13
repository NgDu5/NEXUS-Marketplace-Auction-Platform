package com.group04.platform.auctions.service;

import com.group04.platform.auctions.dto.AuctionEventDtos.DemoRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.Event;
import com.group04.platform.auctions.model.AuctionEventRecord;
import com.group04.platform.auctions.model.EventSlot;
import com.group04.platform.auctions.repository.AuctionEventRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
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
    private final int weeksAhead;
    private final Duration baseDuration;
    private final boolean demoEnabled;
    private final AtomicReference<Instant> lastEnsure = new AtomicReference<>(Instant.EPOCH);
    private final com.group04.platform.orders.service.SellerProgramService program;
    private final long exposureSeconds;

    AuctionEventService(AuctionEventRepository events, Access access, AuditLog audit, RequestValidator validator, @Value("${nexus.auction.event-weeks-ahead:4}") int weeksAhead,
                        @Value("${nexus.auction.base-duration-hours:24}") int baseHours, @Value("${nexus.auction.demo-events-enabled:true}") boolean demoEnabled,
                        com.group04.platform.orders.service.SellerProgramService program, @Value("${nexus.marketplace.day-event-min-exposure-minutes:360}") long exposureMinutes) {
        this.program = program; this.exposureSeconds = exposureMinutes * 60;
        this.events = events; this.access = access; this.audit = audit; this.validator = validator;
        this.weeksAhead = weeksAhead; this.baseDuration = Duration.ofHours(baseHours); this.demoEnabled = demoEnabled;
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
        var out = new ArrayList<EventSlot>();
        LocalDate today = now.atZone(ZONE).toLocalDate();
        for (int d = 0; d <= weeksAhead * 7; d++) {
            LocalDate day = today.plusDays(d);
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
        for (EventSlot slot : slotsFor(now, weeksAhead, baseDuration)) {
            if (events.insertIfAbsent(slot.key(), slot.kind(), slot.start(), slot.start().plus(baseDuration))) created++;
        }
        return created;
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
