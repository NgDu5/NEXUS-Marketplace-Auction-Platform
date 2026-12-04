package com.group04.platform.orders.controller;

import com.group04.platform.orders.dto.PayoutControlDtos.Created;
import com.group04.platform.orders.dto.PayoutControlDtos.EvidenceRequest;
import com.group04.platform.orders.dto.PayoutControlDtos.EvidenceRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldRequest;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldRow;
import com.group04.platform.orders.dto.PayoutControlDtos.HoldTarget;
import com.group04.platform.orders.dto.PayoutControlDtos.ReleaseRequest;
import com.group04.platform.orders.service.PayoutControlService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Kiểm soát dòng tiền: giữ tiền, duyệt giải ngân, bằng chứng")
@RestController
@RequestMapping("/api/v1")
class PayoutControlController {
    private final PayoutControlService control;

    PayoutControlController(PayoutControlService control) { this.control = control; }

    @GetMapping("/operations/payout-holds")
    List<HoldRow> queue(@RequestParam(defaultValue = "OPEN") String state, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) { return control.queue(state, page, size); }

    @GetMapping("/operations/payout-holds/order") HoldTarget target(@RequestParam String number) { return control.target(number); }

    @PostMapping("/operations/orders/{id}/payout-hold") HoldRow hold(@PathVariable UUID id, @RequestBody HoldRequest body) { return control.hold(id, body); }

    @PostMapping("/operations/payout-holds/{id}/release") HoldRow release(@PathVariable UUID id, @RequestBody(required = false) ReleaseRequest body) { return control.release(id, body == null ? new ReleaseRequest(null) : body); }

    @GetMapping("/seller/payout-holds") List<HoldRow> mine() { return control.mine(); }

    @PostMapping("/orders/{id}/evidence") Created addEvidence(@PathVariable UUID id, @RequestBody EvidenceRequest body) { return control.addEvidence(id, body); }

    @PostMapping(value = "/orders/{id}/evidence/photos", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    Created addEvidencePhoto(@PathVariable UUID id, @RequestParam String kind, @RequestParam(required = false) String note, @RequestParam("file") org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
        return control.addEvidencePhoto(id, kind, note, file.getBytes());
    }

    @GetMapping("/orders/{id}/evidence") List<EvidenceRow> evidence(@PathVariable UUID id) { return control.evidence(id); }
}
