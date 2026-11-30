package com.group04.platform.notifications.controller;

import com.group04.platform.notifications.service.Announcements;
import com.group04.platform.notifications.dto.NotificationResponses.Announcement;
import com.group04.platform.notifications.service.NotificationService;
import com.group04.platform.notifications.dto.NotificationResponses.Count;
import com.group04.platform.notifications.dto.NotificationResponses.Item;
import com.group04.platform.notifications.dto.NotificationResponses.Marked;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Thông báo")
@RestController
@RequestMapping("/api/v1")
class NotificationController {
    private final NotificationService notifications;

    private final Announcements announcements;

    NotificationController(NotificationService notifications, Announcements announcements) { this.notifications = notifications; this.announcements = announcements; }

    /** The lines of the running banner that are still current. Public: it says nothing about any person. */
    @GetMapping("/announcements") List<Announcement> announcements() { return announcements.live(); }

    @GetMapping("/me/notifications")
    List<Item> inbox(@RequestParam(defaultValue = "false") boolean unread, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "30") int size) { return notifications.inbox(unread, page, size); }

    @GetMapping("/me/notifications/unread-count") Count unread() { return notifications.unread(); }

    @PostMapping("/me/notifications/{id}/read") Item read(@PathVariable UUID id) { return notifications.markRead(id); }

    @PostMapping("/me/notifications/read-all") Marked readAll() { return notifications.markAllRead(); }
}
