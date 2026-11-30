package com.group04.platform.catalog.controller;

import com.group04.platform.catalog.dto.DossierDtos.AppraisalCompletion;
import com.group04.platform.catalog.dto.DossierDtos.AppraisalRequest;
import com.group04.platform.catalog.dto.DossierDtos.Check;
import com.group04.platform.catalog.dto.DossierDtos.Evidence;
import com.group04.platform.catalog.dto.DossierDtos.Save;
import com.group04.platform.catalog.service.DossierAppraisalService;
import com.group04.platform.catalog.service.DossierService;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1")
class DossierController {
    private final DossierService dossiers;
    private final DossierAppraisalService appraisals;

    DossierController(DossierService dossiers, DossierAppraisalService appraisals) {
        this.dossiers = dossiers;
        this.appraisals = appraisals;
    }

    @GetMapping("/products/{id}/dossier")
    JsonNode publicProduct(@PathVariable UUID id) { return dossiers.publicProduct(id); }

    @GetMapping("/seller/products/{id}/dossier")
    JsonNode sellerProduct(@PathVariable UUID id) { return dossiers.own(id); }

    @PutMapping("/seller/products/{id}/dossier")
    JsonNode save(@PathVariable UUID id, @RequestBody Save body) { return dossiers.save(id, body); }

    @GetMapping("/operations/moderation/products/{id}/dossier")
    JsonNode moderation(@PathVariable UUID id) { return dossiers.moderation(id); }

    @PostMapping("/operations/moderation/products/{id}/dossier/check")
    JsonNode check(@PathVariable UUID id, @RequestBody Check body) { return dossiers.check(id, body.revision()); }

    @GetMapping("/seller/products/{id}/dossier/appraisals")
    List<JsonNode> ownedAppraisals(@PathVariable UUID id) { return appraisals.owned(id); }

    @PostMapping("/seller/products/{id}/dossier/appraisals")
    JsonNode requestAppraisal(@PathVariable UUID id, @RequestBody AppraisalRequest body) { return appraisals.request(id, body); }

    @GetMapping("/operations/moderation/dossier-appraisals")
    List<JsonNode> appraisalQueue(@RequestParam(defaultValue = "REQUESTED") String status,
                                  @RequestParam(defaultValue = "50") int limit, @RequestParam(defaultValue = "0") int offset) {
        return appraisals.queue(status, limit, offset);
    }

    @PostMapping("/operations/moderation/dossier-appraisals/{id}/claim")
    JsonNode claimAppraisal(@PathVariable UUID id) { return appraisals.claim(id); }

    @PostMapping("/operations/moderation/dossier-appraisals/{id}/complete")
    JsonNode completeAppraisal(@PathVariable UUID id, @RequestBody AppraisalCompletion body) { return appraisals.complete(id, body); }

    @PostMapping(value = "/seller/products/{id}/dossier/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    Evidence upload(@PathVariable UUID id, @RequestParam("file") MultipartFile file) throws IOException {
        return new Evidence(dossiers.upload(id, file.getBytes()));
    }

    @GetMapping("/dossier-evidence/{productId}/{mediaId}")
    ResponseEntity<byte[]> evidence(@PathVariable UUID productId, @PathVariable UUID mediaId) {
        var image = dossiers.evidence(productId, mediaId);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType()))
            .cacheControl(CacheControl.noStore().cachePrivate())
            .header("X-Content-Type-Options", "nosniff")
            .header("Content-Security-Policy", "default-src 'none'")
            .body(image.data());
    }
}
