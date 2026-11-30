package com.group04.platform.aftersales.controller;

import com.group04.platform.aftersales.service.CaseService;
import com.group04.platform.aftersales.dto.CaseRequests.CancelRequest;
import com.group04.platform.aftersales.dto.CaseRequests.Complaint;
import com.group04.platform.aftersales.dto.CaseRequests.Decision;
import com.group04.platform.aftersales.dto.CaseRequests.Statement;
import com.group04.platform.aftersales.dto.CaseResponses.Detail;
import com.group04.platform.aftersales.dto.CaseResponses.Summary;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for buyer, seller, and operations case workflows. */
@Tag(name = "Khiếu nại, hủy đơn và trả hàng")
@RestController
@RequestMapping("/api/v1")
class CaseController {
    private final CaseService cases;

    CaseController(CaseService cases) { this.cases = cases; }

    @PostMapping("/orders/{id}/complaints") Detail complaint(@PathVariable UUID id, @RequestBody Complaint body) { return cases.openComplaint(id, body); }

    @PostMapping(value = "/orders/{id}/complaint-evidence", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    java.util.Map<String, String> evidence(@PathVariable UUID id, @RequestParam("file") org.springframework.web.multipart.MultipartFile file) throws java.io.IOException { return java.util.Map.of("url", cases.uploadEvidence(id, file.getBytes())); }

    @GetMapping("/cases/{id}") Detail mine(@PathVariable UUID id) { return cases.mine(id); }

    @GetMapping("/cases") List<Summary> buyerCases() { return cases.buyerCases(); }

    @PostMapping(value = "/seller/cases/{id}/evidence", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    java.util.Map<String, String> sellerEvidence(@PathVariable UUID id, @RequestParam("file") org.springframework.web.multipart.MultipartFile file) throws java.io.IOException { return java.util.Map.of("url", cases.uploadSellerEvidence(id, file.getBytes())); }

    @PostMapping("/orders/{id}/cancel-request") Detail cancelRequest(@PathVariable UUID id, @RequestBody CancelRequest body) { return cases.openCancelRequest(id, body); }

    @GetMapping("/orders/{id}/cases") List<Summary> ofOrder(@PathVariable UUID id) { return cases.ofOrder(id); }

    @PostMapping("/cases/{id}/return/shipped") Detail returnShipped(@PathVariable UUID id, @RequestBody Statement body) { return cases.returnShipped(id, body); }

    @GetMapping("/seller/cases") List<Summary> sellerCases() { return cases.sellerCases(); }

    @PostMapping("/seller/cases/{id}/respond") Detail respond(@PathVariable UUID id, @RequestBody Statement body) { return cases.respond(id, body); }

    @PostMapping("/seller/cases/{id}/accept-cancel") Detail acceptCancel(@PathVariable UUID id, @RequestBody Statement body) { return cases.acceptCancel(id, body); }

    @PostMapping("/seller/cases/{id}/return/received") Detail returnReceived(@PathVariable UUID id, @RequestBody Statement body) { return cases.returnReceived(id, body); }

    @GetMapping("/operations/cases")
    List<Summary> queue(@RequestParam(defaultValue = "active") String state, @RequestParam(required = false) String type, @RequestParam(defaultValue = "any") String owner,
                        @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "30") int size,
                        @RequestParam(required = false) UUID caseId) { return cases.queue(state, type, owner, page, size, caseId); }

    @GetMapping("/operations/cases/{id}") Detail detail(@PathVariable UUID id) { return cases.detail(id); }

    @PostMapping("/operations/cases/{id}/claim") Detail claim(@PathVariable UUID id) { return cases.claim(id); }

    @PostMapping("/operations/cases/{id}/notes") Detail note(@PathVariable UUID id, @RequestBody Statement body) { return cases.addNote(id, body); }

    @PostMapping("/operations/cases/{id}/decide") Detail decide(@PathVariable UUID id, @RequestBody Decision body) { return cases.decide(id, body); }
}
