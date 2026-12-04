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
@org.springframework.modulith.NamedInterface("api")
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
        carts.upsert(cart, productId, req.quantity());
        return carts.lines(cart);
    }

    /**
     * Adds {@code quantity} of a product to the cart (on top of what is already there), with the same checks as setting the quantity by hand. Used when the user confirms the assistant's offer.
     * Returns how many of this product the cart now holds.
     */
    @Transactional
    public int addProduct(UUID productId, int quantity) {
        var actor = access.writing("CART.MANAGE");
        if (quantity < 1 || quantity > 10) throw Failure.invalid("Số lượng từ 1 đến 10.");
        UUID cart = carts.lockCart(actor.id());
        var product = catalog.snapshot(productId, false);
        if (!product.tradable() || !product.fixedSaleEnabled()) throw Failure.missing();
        if (product.sellerId().equals(actor.id())) throw Failure.conflict("SELF_TRANSACTION_FORBIDDEN", "Không được mua hàng của chính mình.");
        int already = carts.lines(cart).stream().filter(l -> productId.equals(l.productId())).mapToInt(l -> l.quantity() == null ? 0 : l.quantity()).sum();
        int total = already + quantity;
        if (total > 10) throw Failure.conflict("CART_LIMIT", "Mỗi sản phẩm tối đa 10 trong giỏ.");
        carts.upsert(cart, productId, total);
        return total;
    }

    @Transactional
    public Removed remove(UUID item) {
        var actor = access.writing("CART.MANAGE");
        carts.remove(item, carts.lockCart(actor.id()));
        return new Removed(item);
    }
}
