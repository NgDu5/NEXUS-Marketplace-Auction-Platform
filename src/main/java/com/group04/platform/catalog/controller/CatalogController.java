package com.group04.platform.catalog.controller;

import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.catalog.model.SavedSearchCriteria;
import com.group04.platform.catalog.dto.CategoryRequest;
import com.group04.platform.catalog.dto.CategoryResponse;
import com.group04.platform.catalog.dto.CategoryResponses.AdminCategory;
import com.group04.platform.catalog.dto.CategoryUpdateRequest;
import com.group04.platform.catalog.dto.ModerationDecisionRequest;
import com.group04.platform.catalog.dto.ProductResponse;
import com.group04.platform.catalog.dto.ProductResponses.ModerationRow;
import com.group04.platform.catalog.dto.ShopResponse;
import com.group04.platform.catalog.dto.UpdateProductRequest;
import com.group04.platform.platform.idempotency.Payload;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Danh mục và sản phẩm")
@RestController
@RequestMapping("/api/v1")
class CatalogController {
    private final CatalogService catalog;

    CatalogController(CatalogService catalog) { this.catalog = catalog; }

    @GetMapping("/categories") List<CategoryResponse> categories() { return catalog.categories(); }

    @GetMapping("/products")
    List<ProductResponse> list(@RequestParam(defaultValue = "") String q, @RequestParam(required = false) UUID category, @RequestParam(defaultValue = "0") int page,
                               @RequestParam(defaultValue = "newest") String sort, @RequestParam(required = false) Long minPrice, @RequestParam(required = false) Long maxPrice,
                               @RequestParam(defaultValue = "false") boolean inStock, @RequestParam(required = false) UUID seller,
                               @RequestParam(defaultValue = "") String maker, @RequestParam(defaultValue = "") String period) {
        return catalog.search(new SavedSearchCriteria(q, category, minPrice, maxPrice, inStock, maker, period), page, sort, seller);
    }

    /** The number of products the list above matches, for its page numbers. */
    @GetMapping("/products/count")
    Map<String, Long> count(@RequestParam(defaultValue = "") String q, @RequestParam(required = false) UUID category,
                            @RequestParam(required = false) Long minPrice, @RequestParam(required = false) Long maxPrice,
                            @RequestParam(defaultValue = "false") boolean inStock, @RequestParam(required = false) UUID seller,
                            @RequestParam(defaultValue = "") String maker, @RequestParam(defaultValue = "") String period) {
        return Map.of("total", catalog.count(new SavedSearchCriteria(q, category, minPrice, maxPrice, inStock, maker, period), seller));
    }

    @GetMapping("/products/{id}") ProductResponse product(@PathVariable UUID id) { return catalog.publicProduct(id); }

    @GetMapping("/products/recently-viewed")
    List<ProductResponse> recentlyViewed(@RequestParam List<UUID> ids) { return catalog.recentlyViewed(ids); }

    @GetMapping("/shops/{id}") ShopResponse shop(@PathVariable UUID id) { return catalog.shop(id); }

    @GetMapping("/shop-follows") List<ShopResponse> followedShops() { return catalog.followedShops(); }

    @PutMapping("/shop-follows/{seller}") List<ShopResponse> followShop(@PathVariable UUID seller) { return catalog.followShop(seller); }

    @DeleteMapping("/shop-follows/{seller}") List<ShopResponse> unfollowShop(@PathVariable UUID seller) { return catalog.unfollowShop(seller); }

    @GetMapping("/seller/products") List<ProductResponse> own() { return catalog.ownProducts(); }

    @PostMapping("/seller/products") ProductResponse create(@RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return catalog.create(key, new Payload(body)); }

    @PatchMapping("/seller/products/{id}") ProductResponse edit(@PathVariable UUID id, @RequestBody UpdateProductRequest body) { return catalog.update(id, body); }

    @PostMapping("/seller/products/{id}/submit") ProductResponse submit(@PathVariable UUID id) { return catalog.submitForReview(id); }

    @GetMapping("/operations/moderation/products") List<ModerationRow> moderationQueue(@RequestParam(required = false) String status) { return catalog.moderationQueue(status); }

    @PostMapping("/operations/moderation/products/{id}/approve")
    ProductResponse approve(@PathVariable UUID id, @RequestBody(required = false) ModerationDecisionRequest body) { return catalog.approve(id, body == null ? new ModerationDecisionRequest(null) : body); }

    @PostMapping("/operations/moderation/products/{id}/reject")
    ProductResponse reject(@PathVariable UUID id, @RequestBody ModerationDecisionRequest body) { return catalog.reject(id, body); }

    @GetMapping("/admin/categories") List<AdminCategory> adminCategories() { return catalog.adminCategories(); }

    @PostMapping("/admin/categories") AdminCategory createCategory(@RequestBody CategoryRequest body) { return catalog.createCategory(body); }

    @PatchMapping("/admin/categories/{id}") AdminCategory updateCategory(@PathVariable UUID id, @RequestBody CategoryUpdateRequest body) { return catalog.updateCategory(id, body); }
}
