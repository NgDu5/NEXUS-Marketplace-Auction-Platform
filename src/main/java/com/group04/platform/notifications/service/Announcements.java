package com.group04.platform.notifications.service;

import com.group04.platform.notifications.dto.NotificationResponses.Announcement;
import com.group04.platform.notifications.repository.AnnouncementRepository;
import com.group04.platform.notifications.repository.NotificationRepository;
import com.group04.platform.platform.integration.mail.MailSender;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * What the platform says to everyone at once, over three channels that do not wait for each other: an in-app notification for every active user, an e-mail for every user with a real address
 * (queued, then sent by a scheduled job over SMTP, retried when the mail server fails) and a line in the running banner at the top of the site until it expires.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class Announcements {
    private static final Logger LOG = LoggerFactory.getLogger(Announcements.class);
    private static final int MAX_ATTEMPTS = 4;
    private static final int BATCH = 10;

    private final AnnouncementRepository announcements;
    private final NotificationRepository notifications;
    private final MailSender mail;
    private final long mailEverySeconds;
    private final AtomicReference<Instant> lastMail = new AtomicReference<>(Instant.EPOCH);

    Announcements(AnnouncementRepository announcements, NotificationRepository notifications, MailSender mail,
                  @Value("${nexus.announcements.mail-every-seconds:5}") long mailEverySeconds) {
        this.announcements = announcements; this.notifications = notifications; this.mail = mail; this.mailEverySeconds = mailEverySeconds;
    }

    /**
     * Announces `message` to everyone: the running banner for `visibleFor`, a notification for every active user except `alreadyTold` (who have a more specific one), and a mail for each user with a real address.
     * Returns the announcement id.
     */
    @Transactional
    public UUID publish(String kind, String entityType, UUID entityId, UUID by, String title, String message, String mailBody, Duration visibleFor, String eventKey, Collection<UUID> alreadyTold) {
        UUID id = announcements.insert(kind, message, entityId, by, Instant.now().plus(visibleFor));
        notifications.insertForAllActive(kind, entityType, entityId, title, message, eventKey, alreadyTold == null ? List.of() : List.copyOf(alreadyTold));
        announcements.enqueueMail(id, title, mailBody);
        return id;
    }

    public List<Announcement> live() {
        return announcements.live(5).stream().map(r -> new Announcement(r.id(), r.kind(), r.message(), r.createdAt(), r.expiresAt())).toList();
    }

    /** Every few seconds at most: sends a small batch of queued mails. A mail that fails is tried again after a growing pause and given up on after the last attempt, with no effect on any other channel. */
    @Transactional
    public int sendDueMail() {
        Instant now = Instant.now(), last = lastMail.get();
        if (now.isBefore(last.plusSeconds(mailEverySeconds)) || !lastMail.compareAndSet(last, now)) return 0;
        int sent = 0;
        for (var m : announcements.claimDue(BATCH)) {
            boolean ok;
            try { ok = mail.send(m.to(), m.subject(), m.body()); }
            catch (RuntimeException e) { LOG.warn("Announcement mail failed: {}", e.getClass().getSimpleName()); ok = false; }
            if (ok) { announcements.markSent(m.id()); sent++; }
            else announcements.markFailed(m.id(), m.attempts(), MAX_ATTEMPTS, 60);
        }
        return sent;
    }

    public java.util.Map<String, Long> mailStates(UUID announcement) { return announcements.mailStates(announcement); }
}
