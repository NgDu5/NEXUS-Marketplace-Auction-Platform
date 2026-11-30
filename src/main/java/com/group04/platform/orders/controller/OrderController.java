package com.group04.platform.orders.controller;

import com.group04.platform.orders.service.CartService;
import com.group04.platform.orders.service.CheckoutService;
import com.group04.platform.orders.service.OrderService;
import com.group04.platform.orders.dto.CartRequest;
import com.group04.platform.orders.dto.CheckoutRequest;
import com.group04.platform.orders.dto.OrderResponses.CartLine;
import com.group04.platform.orders.dto.OrderResponses.InvoiceDetail;
import com.group04.platform.orders.dto.OrderResponses.OrderDetail;
import com.group04.platform.orders.dto.OrderResponses.OrderSummary;
import com.group04.platform.orders.dto.OrderResponses.Quote;
import com.group04.platform.orders.dto.OrderResponses.Removed;
import com.group04.platform.platform.idempotency.Payload;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Đơn hàng")
@RestController
@RequestMapping("/api/v1")
class OrderController {
    private final CartService cart;
    private final CheckoutService checkout;
    private final OrderService orders;

    OrderController(CartService cart, CheckoutService checkout, OrderService orders) { this.cart = cart; this.checkout = checkout; this.orders = orders; }

    @GetMapping("/me/cart") List<CartLine> cart() { return cart.cart(); }

    @PutMapping("/me/cart") List<CartLine> setCart(@RequestBody CartRequest body) { return cart.setQuantity(body); }

    @DeleteMapping("/me/cart/items/{id}") Removed removeFromCart(@PathVariable UUID id) { return cart.remove(id); }

    @PostMapping("/checkout/quote") Quote quote(@RequestBody CheckoutRequest body) { return checkout.quote(body); }

    @PostMapping("/checkout")
    OrderDetail checkout(@RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return checkout.checkout(key, new Payload(body)); }

    @GetMapping("/orders")
    List<OrderSummary> list(@RequestParam(defaultValue = "mine") String view, @RequestParam(required = false) String q, @RequestParam(required = false) String status, @RequestParam(defaultValue = "0") int page,
                            @RequestParam(defaultValue = "100") int size) { return orders.list(view, q, status, page, size); }

    @GetMapping("/orders/{id}") OrderDetail detail(@PathVariable UUID id) { return orders.detail(id); }
    @GetMapping("/orders/{id}/dossiers") List<tools.jackson.databind.JsonNode> dossiers(@PathVariable UUID id) { return orders.dossierSnapshots(id); }

    @GetMapping("/orders/{id}/invoice") InvoiceDetail invoice(@PathVariable UUID id) { return orders.invoice(id); }

    @PostMapping("/orders/{id}/confirm-receipt") OrderDetail confirmReceipt(@PathVariable UUID id) { return orders.confirmReceipt(id); }

    @PostMapping("/orders/{id}/cancel") OrderDetail cancel(@PathVariable UUID id) { return orders.cancel(id); }
}
