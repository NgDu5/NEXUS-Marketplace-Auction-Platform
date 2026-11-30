package com.group04.platform.identity.controller;

import com.group04.platform.identity.service.ConsentService;
import com.group04.platform.identity.service.ConsentService.Consents;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Điều khoản và chính sách")
@RestController
@RequestMapping("/api/v1")
class ConsentController {
    private final ConsentService consents;

    ConsentController(ConsentService consents) { this.consents = consents; }

    @GetMapping("/me/consents") Consents mine() { return consents.mine(); }

    @PostMapping("/me/consents") Consents accept(@RequestBody Map<String, String> body) { return consents.accept(body.get("document")); }
}
