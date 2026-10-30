package com.group04.platform.identity.controller;

import com.group04.platform.identity.service.SellerApplicationService;
import com.group04.platform.identity.dto.SellerApplicationRequest;
import com.group04.platform.identity.dto.SellerApplicationResponses.Decision;
import com.group04.platform.identity.dto.SellerApplicationResponses.QueueRow;
import com.group04.platform.identity.dto.SellerApplicationResponses.View;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Hồ sơ đăng ký bán hàng")
@RestController
@RequestMapping("/api/v1")
class SellerApplicationController {
    private final SellerApplicationService applications;

    SellerApplicationController(SellerApplicationService applications) { this.applications = applications; }

    @PostMapping("/me/seller-application") View submit(@RequestBody SellerApplicationRequest body) { return applications.submit(body); }

    @GetMapping("/me/seller-application") List<View> mine() { return applications.mine(); }

    @GetMapping("/operations/seller-applications") List<QueueRow> queue(@RequestParam(required = false) String status) { return applications.queue(status); }

    @PostMapping("/operations/seller-applications/{id}/approve") Decision approve(@PathVariable UUID id) { return applications.approve(id); }

    @PostMapping("/operations/seller-applications/{id}/reject") Decision reject(@PathVariable UUID id, @RequestBody Map<String, String> body) { return applications.reject(id, body.get("reason")); }
}
