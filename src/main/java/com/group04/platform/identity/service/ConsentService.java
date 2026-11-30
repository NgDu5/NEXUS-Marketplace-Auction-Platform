package com.group04.platform.identity.service;

import com.group04.platform.identity.repository.ConsentRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Agreement to the platform's documents. The version here is the version the web pages show (features/legal); raise both together when the wording changes,
 * and everyone is asked again.
 */
@Service
@org.springframework.modulith.NamedInterface("api")
public class ConsentService {
    public static final String VERSION = "1.0";
    private static final Set<String> DOCUMENTS = Set.of("TERMS", "PRIVACY", "AUCTION", "SELLER");

    public record Consents(String version, List<String> accepted) {}

    private final ConsentRepository consents;
    private final Access access;
    private final boolean auctionRequired;
    private final boolean registrationRequired;

    ConsentService(ConsentRepository consents, Access access, @Value("${nexus.legal.require-auction-consent:true}") boolean auctionRequired,
                   @Value("${nexus.legal.require-registration-consent:true}") boolean registrationRequired) {
        this.consents = consents; this.access = access; this.auctionRequired = auctionRequired; this.registrationRequired = registrationRequired;
    }

    public boolean registrationRequired() { return registrationRequired; }

    @Transactional(readOnly = true)
    public Consents mine() { return of(access.actor().id()); }

    @Transactional
    public Consents accept(String document) {
        if (document == null || !DOCUMENTS.contains(document)) throw Failure.invalid("Không có tài liệu này.");
        UUID user = access.actor().id();
        consents.accept(user, document, VERSION);
        return of(user);
    }

    /** Used while an account is being created: the person agreed on the registration form. */
    public void record(UUID user, String... documents) {
        for (String document : documents) consents.accept(user, document, VERSION);
    }

    public void requireAuctionConsent(UUID user) {
        if (auctionRequired && !consents.accepted(user, VERSION).contains("AUCTION"))
            throw new Failure(403, "AUCTION_TERMS_REQUIRED", "Bạn cần đọc và đồng ý Quy chế đấu giá trước khi đặt giá.");
    }

    private Consents of(UUID user) { return new Consents(VERSION, consents.accepted(user, VERSION)); }
}
