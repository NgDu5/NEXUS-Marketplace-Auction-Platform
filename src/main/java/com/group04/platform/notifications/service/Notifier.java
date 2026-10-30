package com.group04.platform.notifications.service;

import com.group04.platform.notifications.repository.NotificationRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
@org.springframework.modulith.NamedInterface("api")
public class Notifier {
    private final NotificationRepository notifications;

    Notifier(NotificationRepository notifications) { this.notifications = notifications; }

    public void notify(UUID user, String kind, String entityType, UUID entityId, String title, String body, String eventKey) {
        if (user == null) return;
        notifications.insertOnce(user, kind, entityType, entityId, title, body, eventKey);
    }
}
