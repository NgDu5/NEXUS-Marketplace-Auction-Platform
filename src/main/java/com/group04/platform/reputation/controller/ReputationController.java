package com.group04.platform.reputation.controller;

import com.group04.platform.reputation.dto.ReputationDtos.Entry;
import com.group04.platform.reputation.dto.ReputationDtos.Overview;
import com.group04.platform.reputation.dto.ReputationDtos.ReverseRequest;
import com.group04.platform.reputation.service.BuyerReputationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Uy tín Buyer")
@RestController
@RequestMapping("/api/v1")
class ReputationController {
    private final BuyerReputationService reputation;

    ReputationController(BuyerReputationService reputation) { this.reputation = reputation; }

    @GetMapping("/me/reputation") Overview mine() { return reputation.mine(); }

    @GetMapping("/operations/users/{id}/reputation") Overview of(@PathVariable UUID id) { return reputation.of(id); }

    @PostMapping("/operations/reputation/entries/{id}/reverse") Entry reverse(@PathVariable UUID id, @RequestBody ReverseRequest body) { return reputation.reverse(id, body); }
}
