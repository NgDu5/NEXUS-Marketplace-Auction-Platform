package com.group04.platform.notifications.service;

import com.group04.platform.notifications.dto.NotificationResponses.Count;
import com.group04.platform.notifications.dto.NotificationResponses.Item;
import com.group04.platform.notifications.dto.NotificationResponses.Marked;
import com.group04.platform.notifications.model.Notification;
import com.group04.platform.notifications.repository.NotificationRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationRepository notifications;
    private final Access access;

    NotificationService(NotificationRepository notifications, Access access) { this.notifications = notifications; this.access = access; }

    public List<Item> inbox(boolean unreadOnly, int page, int size) {
        if (page < 0 || page > 10000 || size < 1 || size > 100) throw Failure.invalid("Phân trang không hợp lệ.");
        return notifications.page(access.actor().id(), unreadOnly, page, size).stream().map(NotificationService::toItem).toList();
    }

    public Count unread() { return new Count(notifications.unread(access.actor().id())); }

    @Transactional
    public Item markRead(UUID id) {
        var actor = access.writing("PROFILE.VIEW");
        if (!notifications.markRead(id, actor.id())) throw Failure.missing();
        return toItem(notifications.find(id));
    }

    @Transactional
    public Marked markAllRead() { return new Marked(notifications.markAllRead(access.writing("PROFILE.VIEW").id())); }

    private static Item toItem(Notification n) { return new Item(n.id(), n.kind(), n.entityType(), n.entityId(), n.title(), n.body(), n.createdAt(), n.readAt()); }
}
