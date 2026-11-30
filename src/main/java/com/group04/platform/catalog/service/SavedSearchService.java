package com.group04.platform.catalog.service;

import com.group04.platform.catalog.dto.SavedSearchDtos.AlertSetting;
import com.group04.platform.catalog.dto.SavedSearchDtos.Item;
import com.group04.platform.catalog.dto.SavedSearchDtos.Save;
import com.group04.platform.catalog.repository.ProductRepository;
import com.group04.platform.catalog.repository.SavedSearchRepository;
import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class SavedSearchService {
    private static final Logger LOG = LoggerFactory.getLogger(SavedSearchService.class);
    private final SavedSearchRepository searches;
    private final ProductRepository products;
    private final Access access;
    private final RequestValidator validator;
    private final Notifier notifier;
    private final TransactionTemplate transaction;
    private final boolean jobsEnabled;

    SavedSearchService(SavedSearchRepository searches, ProductRepository products, Access access, RequestValidator validator,
                       Notifier notifier, PlatformTransactionManager transactionManager,
                       @Value("${nexus.jobs-enabled:true}") boolean jobsEnabled) {
        this.searches = searches;
        this.products = products;
        this.access = access;
        this.validator = validator;
        this.notifier = notifier;
        this.transaction = new TransactionTemplate(transactionManager);
        this.jobsEnabled = jobsEnabled;
    }

    public List<Item> list() {
        return searches.list(access.require("CART.MANAGE").id());
    }

    @Transactional
    public Item create(Save request) {
        var buyer = access.writing("CART.MANAGE").id();
        return searches.create(buyer, validate(request), request.filters(), request.alerts());
    }

    @Transactional
    public Item update(UUID id, Save request) {
        var buyer = access.writing("CART.MANAGE").id();
        return searches.update(buyer, id, validate(request), request.filters(), request.alerts());
    }

    @Transactional
    public Item alerts(UUID id, AlertSetting request) {
        var buyer = access.writing("CART.MANAGE").id();
        validator.check(request);
        return searches.alerts(buyer, id, request.alerts());
    }

    @Transactional
    public void delete(UUID id) {
        searches.delete(access.writing("CART.MANAGE").id(), id);
    }

    private String validate(Save request) {
        validator.check(request);
        String name = request.name() == null ? "" : request.name().strip();
        if (name.isEmpty() || name.length() > 80) throw Failure.invalid("Tên tìm kiếm phải có từ 1 đến 80 ký tự.");
        var filters = request.filters();
        filters.validate();
        if (filters.empty()) throw Failure.invalid("Chọn ít nhất một bộ lọc để lưu tìm kiếm.");
        if (filters.category() != null) products.requireActiveCategory(filters.category());
        return name;
    }

    @Scheduled(fixedDelay = 10000, initialDelay = 5000)
    public void sendDue() {
        if (!jobsEnabled) return;
        for (UUID product : searches.pending()) {
            try { transaction.executeWithoutResult(status -> dispatch(product)); }
            catch (RuntimeException failure) {
                LOG.warn("Retry saved-search notification for product {} on next tick ({})", product, failure.getClass().getSimpleName());
            }
        }
    }

    private void dispatch(UUID product) {
        if (!searches.claim(product)) return;
        for (var recipient : searches.recipients(product)) {
            notifier.notify(recipient.buyerId(), "SAVED_SEARCH_MATCH", "PRODUCT", product,
                "Có hiện vật mới phù hợp tìm kiếm", recipient.title(), "saved-search:" + product);
        }
        searches.markProcessed(product);
    }
}
