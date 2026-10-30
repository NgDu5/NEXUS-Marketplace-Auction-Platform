package com.group04.platform.orders.service;

import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.orders.dto.CartRequest;
import com.group04.platform.orders.dto.OrderResponses.CartLine;
import com.group04.platform.orders.dto.OrderResponses.Removed;
import com.group04.platform.orders.repository.CartRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.platform.validation.Text;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {
    private final CartRepository carts;
    private final CatalogService catalog;
    private final Access access;
    private final RequestValidator validator;

    CartService(CartRepository carts, CatalogService catalog, Access access, RequestValidator validator) {
        this.carts = carts; this.catalog = catalog; this.access = access; this.validator = validator;
    }

    @Transactional
    public List<CartLine> cart() {
        var actor = access.writing("CART.MANAGE");
        return carts.lines(carts.lockCart(actor.id()));
    }

    @Transactional
    public List<CartLine> setQuantity(CartRequest req) {
        var actor = access.writing("CART.MANAGE");
        UUID cart = carts.lockCart(actor.id());
        validator.check(req);
        UUID productId = Text.uuid(req.productId());
        var product = catalog.snapshot(productId, false);
        if (!product.tradable() || !product.fixedSaleEnabled()) throw Failure.missing();
        if (product.sellerId().equals(actor.id())) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Không được mua hàng của chính mình.");
        if (carts.holdsOtherSeller(cart, product.sellerId())) throw Failure.conflict("CART_SELLER_MISMATCH", "Một giỏ chỉ gồm hàng của một Seller. Hãy mua hoặc xóa giỏ hiện tại.");
        carts.upsert(cart, productId, req.quantity());
        return carts.lines(cart);
    }

    @Transactional
    public Removed remove(UUID item) {
        var actor = access.writing("CART.MANAGE");
        carts.remove(item, carts.lockCart(actor.id()));
        return new Removed(item);
    }
}
