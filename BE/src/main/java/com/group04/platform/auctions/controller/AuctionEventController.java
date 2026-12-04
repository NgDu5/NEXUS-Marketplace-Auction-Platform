package com.group04.platform.auctions.controller;

import com.group04.platform.auctions.dto.AuctionEventDtos.DemoRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.Event;
import com.group04.platform.auctions.dto.AuctionEventDtos.MonthRequest;
import com.group04.platform.auctions.dto.AuctionEventDtos.MonthResult;
import com.group04.platform.auctions.dto.AuctionEventDtos.MoveRequest;
import com.group04.platform.auctions.service.AuctionEventService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Phiên đấu giá chung")
@RestController
@RequestMapping("/api/v1")
class AuctionEventController {
    private final AuctionEventService events;

    AuctionEventController(AuctionEventService events) { this.events = events; }

    @GetMapping("/auction-events") List<Event> list() { return events.list(); }

    @GetMapping("/seller/auction-quota") List<com.group04.platform.auctions.dto.AuctionEventDtos.Quota> quota() { return events.myQuota(); }

    @PostMapping("/operations/auction-events/demo") Event demo(@RequestBody DemoRequest body) { return events.createDemo(body); }

    @PostMapping("/operations/auction-events/month") MonthResult openMonth(@RequestBody MonthRequest body) { return events.openMonth(body); }

    @PostMapping("/operations/auction-events/{id}/move") Event move(@PathVariable UUID id, @RequestBody MoveRequest body) { return events.move(id, body); }
}
