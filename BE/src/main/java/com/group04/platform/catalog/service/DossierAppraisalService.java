package com.group04.platform.catalog.service;

import com.group04.platform.catalog.dto.DossierDtos.AppraisalCompletion;
import com.group04.platform.catalog.dto.DossierDtos.AppraisalRequest;
import com.group04.platform.catalog.repository.DossierAppraisalRepository;
import com.group04.platform.catalog.repository.DossierRepository;
import com.group04.platform.catalog.repository.ProductRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.audit.AuditRef;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;

@Service
public class DossierAppraisalService {
    private static final Set<String> STATUSES = Set.of("REQUESTED", "IN_REVIEW", "COMPLETED");
    private static final Set<String> OUTCOMES = Set.of("CONSISTENT", "DISCREPANCY", "INCONCLUSIVE");

    private final ProductRepository products;
    private final DossierRepository dossiers;
    private final DossierAppraisalRepository appraisals;
    private final DossierService declarations;
    private final Access access;
    private final AuditLog audit;
    private final RequestValidator validator;

    DossierAppraisalService(ProductRepository products, DossierRepository dossiers, DossierAppraisalRepository appraisals,
                            DossierService declarations, Access access, AuditLog audit, RequestValidator validator) {
        this.products = products;
        this.dossiers = dossiers;
        this.appraisals = appraisals;
        this.declarations = declarations;
        this.access = access;
        this.audit = audit;
        this.validator = validator;
    }

    public List<JsonNode> owned(UUID id) {
        var actor = access.require("PRODUCT.UPDATE");
        if (!products.find(id).sellerId().equals(actor.id())) throw Failure.missing();
        return appraisals.forProduct(id);
    }

    @Transactional
    public JsonNode request(UUID id, AppraisalRequest request) {
        var actor = access.writing("PRODUCT.UPDATE");
        validator.check(request);
        var product = products.lockedOwnedSnapshot(id, actor.id());
        String category = declarations.requireSupportedCategory(product.categoryId());
        if (!product.tradable()) throw Failure.conflict("DOSSIER_NOT_PUBLISHED", "Hãy chờ hồ sơ được công bố trước khi gửi yêu cầu giám định.");
        var dossier = dossiers.current(id);
        if (dossier.isNull()) throw Failure.missing();
        if (dossier.path("revision").asInt() != request.revision())
            throw Failure.conflict("VERSION_CONFLICT", "Hồ sơ đã thay đổi. Hãy mở lại hồ sơ.");
        boolean created = appraisals.request(id, product.title(), category, request.revision(), dossier, actor.id());
        var response = appraisals.requested(id, request.revision());
        if (created) record(response, actor.id(), "REQUESTED", "Đã gửi yêu cầu giám định nội bộ");
        return response;
    }

    public List<JsonNode> queue(String status, int limit, int offset) {
        access.require("PRODUCT.MODERATE");
        if (!STATUSES.contains(status) || limit < 1 || limit > 100 || offset < 0)
            throw Failure.invalid("Bộ lọc yêu cầu giám định không hợp lệ.");
        return appraisals.queue(status, limit, offset);
    }

    @Transactional
    public JsonNode claim(UUID id) {
        var actor = access.writing("PRODUCT.MODERATE");
        var assignment = appraisals.assignment(id);
        var value = assignment.value();
        if (actor.id().equals(assignment.requester()))
            throw Failure.conflict("SELF_REVIEW_FORBIDDEN", "Không được giám định hồ sơ của chính mình.");
        if (value.path("status").asString().equals("REQUESTED")) {
            appraisals.claim(id, actor.id());
            record(value, actor.id(), "CLAIMED", "Đã nhận xử lý yêu cầu giám định nội bộ");
            return appraisals.assignment(id).value();
        }
        if (actor.id().equals(assignment.claimant()) && value.path("status").asString().equals("IN_REVIEW")) return value;
        throw Failure.conflict("APPRAISAL_ALREADY_CLAIMED", "Yêu cầu giám định đã có người xử lý.");
    }

    @Transactional
    public JsonNode complete(UUID id, AppraisalCompletion request) {
        var actor = access.writing("PRODUCT.MODERATE");
        validator.check(request);
        if (!OUTCOMES.contains(request.outcome())) throw Failure.invalid("Kết luận giám định không hợp lệ.");
        String note = request.note().strip();
        var assignment = appraisals.assignment(id);
        var value = assignment.value();
        if (!actor.id().equals(assignment.claimant()))
            throw Failure.conflict("APPRAISAL_NOT_ASSIGNED", "Chỉ nhân viên đã nhận yêu cầu mới được lưu kết luận.");
        if (value.path("status").asString().equals("COMPLETED")) {
            if (value.path("outcome").asString().equals(request.outcome()) && value.path("note").asString().equals(note)) return value;
            throw Failure.conflict("APPRAISAL_COMPLETED", "Yêu cầu giám định đã có kết luận.");
        }
        appraisals.complete(id, request.outcome(), note);
        record(value, actor.id(), "COMPLETED", "Đã lưu kết luận giám định nội bộ");
        return appraisals.assignment(id).value();
    }

    private void record(JsonNode appraisal, UUID actor, String action, String details) {
        audit.record("dossier-appraisal:" + appraisal.path("id").asString() + ":" + action, actor, "PRODUCT.DOSSIER_APPRAISAL_" + action,
            details + ", bản " + appraisal.path("revision").asInt(), AuditRef.none().product(UUID.fromString(appraisal.path("productId").asString())));
    }
}
