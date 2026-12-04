package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.CouponDtos.Available;
import com.group04.platform.orders.dto.CouponDtos.CouponInput;
import com.group04.platform.orders.dto.CouponDtos.CouponReport;
import com.group04.platform.orders.dto.CouponDtos.CouponRow;
import com.group04.platform.orders.dto.CouponDtos.CouponUpdate;
import com.group04.platform.orders.dto.CouponDtos.Preview;
import com.group04.platform.orders.dto.CouponDtos.SuggestedCode;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import com.group04.platform.orders.service.CouponService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Mã giảm giá")
@RestController
@RequestMapping("/api/v1")
class CouponController {
    private final CouponService coupons;

    CouponController(CouponService coupons) { this.coupons = coupons; }

    @GetMapping("/coupons/available") List<Available> available(@org.springframework.web.bind.annotation.RequestParam(required = false) UUID seller) { return coupons.available(seller); }

    @GetMapping("/seller/coupons") List<CouponRow> shopList() { return coupons.listShop(); }

    @PostMapping("/seller/coupons") CouponRow shopCreate(@RequestBody CouponInput body) { return coupons.createShop(body); }

    @PatchMapping("/seller/coupons/{id}") CouponRow shopUpdate(@PathVariable UUID id, @RequestBody CouponUpdate body) { return coupons.updateShop(id, body); }

    @PutMapping("/seller/coupons/{id}") CouponRow shopEditDraft(@PathVariable UUID id, @RequestBody CouponInput body) { return coupons.editDraft(id, body, true); }

    @PostMapping("/seller/coupons/{id}/publish") CouponRow shopPublish(@PathVariable UUID id) { return coupons.publish(id, true); }

    @DeleteMapping("/seller/coupons/{id}") java.util.Map<String, Boolean> shopDelete(@PathVariable UUID id) { coupons.deleteDraft(id, true); return java.util.Map.of("deleted", true); }

    @PostMapping("/seller/coupons/preview") Preview shopPreview(@RequestBody CouponInput body) { return coupons.preview(body, true); }

    @GetMapping("/seller/coupons/suggest-code") SuggestedCode shopSuggest() { return coupons.suggestShop(); }

    @GetMapping("/seller/coupons/report") List<com.group04.platform.orders.dto.CouponDtos.CouponCost> shopReport() { return coupons.reportShop(); }

    @GetMapping("/admin/coupons") List<CouponRow> list() { return coupons.list(); }

    @PostMapping("/admin/coupons") CouponRow create(@RequestBody CouponInput body) { return coupons.create(body); }

    @PatchMapping("/admin/coupons/{id}") CouponRow update(@PathVariable UUID id, @RequestBody CouponUpdate body) { return coupons.update(id, body); }

    @PutMapping("/admin/coupons/{id}") CouponRow editDraft(@PathVariable UUID id, @RequestBody CouponInput body) { return coupons.editDraft(id, body, false); }

    @PostMapping("/admin/coupons/{id}/publish") CouponRow publish(@PathVariable UUID id) { return coupons.publish(id, false); }

    @DeleteMapping("/admin/coupons/{id}") java.util.Map<String, Boolean> delete(@PathVariable UUID id) { coupons.deleteDraft(id, false); return java.util.Map.of("deleted", true); }

    @PostMapping("/admin/coupons/preview") Preview preview(@RequestBody CouponInput body) { return coupons.preview(body, false); }

    @GetMapping("/admin/coupons/suggest-code") SuggestedCode suggest() { return coupons.suggest(); }

    @GetMapping("/admin/coupons/report") CouponReport report() { return coupons.report(); }
}
