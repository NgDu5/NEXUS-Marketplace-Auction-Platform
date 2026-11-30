package com.group04.platform.auctions.controller;

import com.group04.platform.auctions.service.AuctionService;
import com.group04.platform.catalog.service.DossierService;
import com.group04.platform.auctions.dto.AuctionRequests.Edit;
import com.group04.platform.auctions.dto.AuctionResponses.BidAccepted;
import com.group04.platform.auctions.dto.AuctionResponses.Created;
import com.group04.platform.auctions.dto.AuctionResponses.Scheduled;
import com.group04.platform.auctions.dto.AuctionResponses.Summary;
import com.group04.platform.auctions.dto.AuctionResponses.WithOrder;
import com.group04.platform.platform.idempotency.Payload;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Đấu giá")
@RestController
@RequestMapping("/api/v1")
class AuctionController {
    private final AuctionService auctions;
    private final DossierService dossiers;

    AuctionController(AuctionService auctions, DossierService dossiers) {
        this.auctions = auctions;
        this.dossiers = dossiers;
    }

    @GetMapping("/auctions")
    List<Summary> list(@RequestParam(required = false) String status, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "100") int size) { return auctions.list(status, page, size); }

    @GetMapping("/seller/auctions") List<WithOrder> own() { return auctions.own(); }

    @GetMapping("/seller/auction-candidates") List<com.group04.platform.auctions.dto.AuctionResponses.Candidate> candidates() { return auctions.candidates(); }

    @GetMapping("/auctions/{id}") Object detail(@PathVariable UUID id) { return auctions.detail(id); }

    @GetMapping("/auctions/{id}/dossier")
    tools.jackson.databind.JsonNode dossier(@PathVariable UUID id) { return dossiers.auctionSnapshot(id); }

    @PostMapping("/seller/auctions")
    Created create(@RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return auctions.create(key, new Payload(body)); }

    @PatchMapping("/seller/auctions/{id}") WithOrder edit(@PathVariable UUID id, @RequestBody Edit body) { return auctions.edit(id, body); }

    @PostMapping("/seller/auctions/{id}/schedule") Scheduled schedule(@PathVariable UUID id) { return auctions.schedule(id); }

    @PostMapping("/seller/auctions/{id}/cancel") WithOrder cancel(@PathVariable UUID id, @RequestBody Map<String, String> body) { return auctions.cancel(id, body.get("reason")); }

    @PostMapping("/operations/auctions/{id}/suspend") WithOrder suspend(@PathVariable UUID id, @RequestBody Map<String, String> body) { return auctions.suspend(id, body.get("reason")); }

    @PostMapping("/auctions/{id}/buy-now")
    WithOrder buyNow(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key) { return auctions.buyNow(id, key); }

    @PostMapping("/auctions/{id}/bids")
    BidAccepted bid(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return auctions.bid(id, key, new Payload(body)); }
}
