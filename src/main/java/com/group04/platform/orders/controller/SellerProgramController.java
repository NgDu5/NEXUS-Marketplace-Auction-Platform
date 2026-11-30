package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.SellerProgramDtos.BuyPackage;
import com.group04.platform.orders.dto.SellerProgramDtos.DescriptionDraft;
import com.group04.platform.orders.dto.SellerProgramDtos.DescriptionDraftInput;
import com.group04.platform.orders.dto.SellerProgramDtos.Overview;
import com.group04.platform.orders.dto.SellerProgramDtos.PackageBought;
import com.group04.platform.orders.dto.SellerProgramDtos.Review;
import com.group04.platform.orders.dto.SellerProgramDtos.SellerRow;
import com.group04.platform.orders.service.SellerProgramService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Chương trình người bán: cấp tin cậy, gói VIP/Pro, xác minh")
@RestController
@RequestMapping("/api/v1")
class SellerProgramController {
    private final SellerProgramService program;

    SellerProgramController(SellerProgramService program) { this.program = program; }

    @GetMapping("/seller/program") Overview mine() { return program.mine(); }

    @PostMapping("/seller/program/packages") PackageBought buy(@RequestHeader("Idempotency-Key") String key, @RequestBody BuyPackage body) { return program.buy(key, body); }

    @PostMapping("/seller/program/description-draft") DescriptionDraft descriptionDraft(@RequestBody DescriptionDraftInput body) { return program.descriptionDraft(body); }

    @GetMapping("/operations/sellers")
    List<SellerRow> queue(@RequestParam(required = false) String status, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) { return program.queue(status, page, size); }

    @GetMapping("/operations/sellers/{id}/program") Overview of(@PathVariable UUID id) { return program.of(id); }

    @PostMapping("/operations/sellers/{id}/verification") Overview review(@PathVariable UUID id, @RequestBody Review body) { return program.review(id, body); }
}
