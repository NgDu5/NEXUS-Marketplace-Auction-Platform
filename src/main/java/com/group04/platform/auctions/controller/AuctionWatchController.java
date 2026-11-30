package com.group04.platform.auctions.controller;

import com.group04.platform.auctions.dto.AuctionWatchDtos.Preference;
import com.group04.platform.auctions.dto.AuctionWatchDtos.State;
import com.group04.platform.auctions.dto.AuctionWatchDtos.Watched;
import com.group04.platform.auctions.service.AuctionWatchService;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/auction-watch")
class AuctionWatchController {
    private final AuctionWatchService watch;

    AuctionWatchController(AuctionWatchService watch) { this.watch = watch; }

    @GetMapping
    List<Watched> list(@RequestParam(defaultValue = "0") int page) { return watch.list(page); }

    @GetMapping("/{id}")
    State state(@PathVariable UUID id) { return watch.state(id); }

    @PutMapping("/{id}")
    State follow(@PathVariable UUID id, @RequestBody Preference preference) { return watch.follow(id, preference.remind()); }

    @DeleteMapping("/{id}")
    State remove(@PathVariable UUID id) { return watch.remove(id); }
}
