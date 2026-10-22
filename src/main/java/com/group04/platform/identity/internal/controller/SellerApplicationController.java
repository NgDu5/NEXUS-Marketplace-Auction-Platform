package com.group04.platform.identity.internal.controller;

import com.group04.platform.identity.internal.service.SellerApplicationService;
import com.group04.platform.identity.internal.dto.RejectApplicationRequest;
import com.group04.platform.identity.internal.dto.SellerApplicationRequest;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.Decision;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.QueueRow;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.View;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** HTTP routing for seller registration: the applicant's own requests and the staff review queue. */
@RestController
@RequestMapping("/api/v1")
class SellerApplicationController {
    private final SellerApplicationService applications;

    SellerApplicationController(SellerApplicationService applications) { this.applications = applications; }

    @PostMapping("/me/seller-application") View submit(@RequestBody SellerApplicationRequest body) { return applications.submit(body); }

    @GetMapping("/me/seller-application") List<View> mine() { return applications.mine(); }

    @GetMapping("/operations/seller-applications") List<QueueRow> queue(@RequestParam(required = false) String status) { return applications.queue(status); }

    @PostMapping("/operations/seller-applications/{id}/approve") Decision approve(@PathVariable UUID id) { return applications.approve(id); }

    @PostMapping("/operations/seller-applications/{id}/reject") Decision reject(@PathVariable UUID id, @RequestBody RejectApplicationRequest body) { return applications.reject(id, body.reason()); }
}
