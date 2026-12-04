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
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

@Tag(name = "Hồ sơ đăng ký bán hàng")
@RestController
@RequestMapping("/api/v1")
class SellerApplicationController {
    private final SellerApplicationService applications;

    SellerApplicationController(SellerApplicationService applications) { this.applications = applications; }

    @PostMapping("/me/seller-application") View submit(@RequestBody SellerApplicationRequest body) { return applications.submit(body); }

    @GetMapping("/me/seller-application") List<View> mine() { return applications.mine(); }

    @GetMapping("/operations/seller-applications") List<QueueRow> queue(@RequestParam(required = false) String status) { return applications.queue(status); }

    @GetMapping("/operations/seller-applications/{id}/documents/{document}")
    ResponseEntity<byte[]> document(@PathVariable UUID id, @PathVariable UUID document) {
        var stored = applications.document(id, document);
        // identity papers: never cached by a shared proxy, never interpreted as anything but the image they are
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(stored.contentType())).header("X-Content-Type-Options", "nosniff")
            .header("Content-Security-Policy", "default-src 'none'").cacheControl(CacheControl.noStore()).body(stored.data());
    }

    @PostMapping("/operations/seller-applications/{id}/approve") Decision approve(@PathVariable UUID id) { return applications.approve(id); }

    @PostMapping("/operations/seller-applications/{id}/reject") Decision reject(@PathVariable UUID id, @RequestBody Map<String, String> body) { return applications.reject(id, body.get("reason")); }
}
