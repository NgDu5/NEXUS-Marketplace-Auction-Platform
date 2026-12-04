package com.group04.platform.auctions.service;

import com.group04.platform.auctions.dto.AuctionWatchDtos.State;
import com.group04.platform.auctions.dto.AuctionWatchDtos.Watched;
import com.group04.platform.auctions.repository.AuctionWatchRepository;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class AuctionWatchService {
    private final Access access;
    private final AuctionWatchRepository watch;
    private final Notifier notifier;
    private final boolean jobsEnabled;

    AuctionWatchService(Access access, AuctionWatchRepository watch, Notifier notifier,
                        @Value("${nexus.jobs-enabled:true}") boolean jobsEnabled) {
        this.access = access;
        this.watch = watch;
        this.notifier = notifier;
        this.jobsEnabled = jobsEnabled;
    }

    public List<Watched> list(int page) {
        var buyer = access.require("AUCTION.BID").id();
        if (page < 0 || page > 10000) throw Failure.invalid("Trang không hợp lệ.");
        return watch.list(buyer, page);
    }

    public State state(UUID auction) {
        var preference = watch.preference(access.require("AUCTION.BID").id(), auction);
        return preference.isEmpty() ? new State(false, false) : new State(true, preference.getFirst());
    }

    @Transactional
    public State follow(UUID auction, boolean remind) {
        var buyer = access.writing("AUCTION.BID").id();
        if (!watch.follow(buyer, auction, remind)) {
            throw Failure.conflict("AUCTION_NOT_FOLLOWABLE", "Chỉ theo dõi được phiên sắp mở hoặc đang diễn ra.");
        }
        return new State(true, remind);
    }

    /** Follows a lot with reminders on, as the user: the same use case as the follow button. Used when the user confirms the assistant's offer. */
    @Transactional
    public void followLot(UUID auction) { follow(auction, true); }

    @Transactional
    public State remove(UUID auction) {
        watch.remove(access.writing("AUCTION.BID").id(), auction);
        return new State(false, false);
    }

    @Transactional
    @Scheduled(fixedDelay = 30000, initialDelay = 5000)
    public void sendDue() {
        if (!jobsEnabled) return;
        for (var reminder : watch.due()) {
            notifier.notify(reminder.buyer(), "AUCTION_REMINDER", "AUCTION", reminder.auction(),
                reminder.starting() ? "Phiên đấu giá sắp mở" : "Phiên đấu giá sắp kết thúc",
                reminder.title(), reminder.key());
        }
    }
}
