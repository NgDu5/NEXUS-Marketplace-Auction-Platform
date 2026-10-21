package com.group04.platform.identity.internal;

import com.group04.platform.identity.internal.dto.SellerApplicationRequest;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.Decision;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.QueueRow;
import com.group04.platform.identity.internal.dto.SellerApplicationResponses.View;
import com.group04.platform.identity.internal.repository.AccountAuditRepository;
import com.group04.platform.identity.internal.repository.SellerApplicationRepository;
import com.group04.platform.identity.internal.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.Access;
import com.group04.platform.platform.Hashing;
import com.group04.platform.platform.RequestValidator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seller registration (NX-07, single-role accounts). A SELLER account is created by the seller sign-up together with its application; until staff approve it the account can only manage its
 * profile and its application. Staff approve (the account becomes an approved seller and the shop's pickup address is provisioned) or reject with a reason, after which the applicant may apply
 * again. A client can never grant itself a role or an approval.
 */
@Service
public class SellerApplicationService {
    private final SellerApplicationRepository applications;
    private final UserRepository users;
    private final Access access;
    private final AccountAuditRepository audit;
    private final RequestValidator validator;

    SellerApplicationService(SellerApplicationRepository applications, UserRepository users, Access access, AccountAuditRepository audit, RequestValidator validator) {
        this.applications = applications; this.users = users; this.access = access; this.audit = audit; this.validator = validator;
    }

    /** Submit (or, with identical content while one is pending, get the pending one back). Rejected applicants can submit a corrected one. */
    @Transactional
    public View submit(SellerApplicationRequest req) {
        var actor = access.writing("SELLER_APPLICATION.SUBMIT");
        return createFor(actor.id(), req);
    }

    /** The application of a SELLER account that is not approved yet: a repeat of the pending one returns it, a different one while it is pending is refused, a rejected one may be replaced. */
    View createFor(UUID user, SellerApplicationRequest req) {
        validator.check(req);
        requireTypeFields(req);
        if (users.sellerApproved(user)) throw Failure.conflict("ALREADY_SELLER", "Tài khoản người bán đã được duyệt.");
        String hash = Hashing.sha256(String.join("|", req.applicantType(), req.shopName(), String.valueOf(req.legalName()), String.valueOf(req.taxCode()), String.valueOf(req.identityNumber()), req.contactName(),
            req.contactPhone(), req.pickupAddress(), req.payoutBank(), req.payoutAccountName(), req.payoutAccountNumber(), String.valueOf(req.note())));
        var pending = applications.pendingOf(user);
        if (pending != null) {
            if (pending.requestHash().equals(hash)) return applications.find(pending.id());
            throw Failure.conflict("APPLICATION_PENDING", "Bạn đã có hồ sơ đang chờ duyệt; chờ kết quả trước khi gửi hồ sơ khác.");
        }
        UUID id = applications.insert(user, req, hash);
        audit.record(user, user, "SELLER_APPLICATION.SUBMITTED", req.applicantType());
        return applications.find(id);
    }

    /** The caller's applications, newest first (the first one is the current state). */
    public List<View> mine() { return applications.ofUser(access.require("SELLER_APPLICATION.SUBMIT").id()); }

    private static void requireTypeFields(SellerApplicationRequest r) {
        if (r.applicantType().equals("INDIVIDUAL")) {
            if (r.identityNumber() == null) throw Failure.invalid("Cá nhân cần số định danh (CCCD/CMND).");
        } else if (r.taxCode() == null || r.legalName() == null) {
            throw Failure.invalid("Hộ kinh doanh/doanh nghiệp cần tên pháp lý và mã số thuế.");
        }
    }
}
