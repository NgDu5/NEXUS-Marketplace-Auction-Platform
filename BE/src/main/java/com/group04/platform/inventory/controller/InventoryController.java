package com.group04.platform.inventory.controller;

import com.group04.platform.inventory.service.InventoryService;
import com.group04.platform.inventory.model.PickupAddress;
import com.group04.platform.inventory.dto.AddressRequest;
import com.group04.platform.inventory.dto.InventoryResponses.AddressSelected;
import com.group04.platform.inventory.dto.InventoryResponses.Movement;
import com.group04.platform.inventory.dto.InventoryResponses.MovementCreated;
import com.group04.platform.inventory.dto.InventoryResponses.Reservation;
import com.group04.platform.inventory.dto.InventoryResponses.Stock;
import com.group04.platform.platform.idempotency.Payload;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Tồn kho và địa điểm lấy hàng")
@RestController
@RequestMapping("/api/v1")
class InventoryController {
    private final InventoryService inventory;

    InventoryController(InventoryService inventory) { this.inventory = inventory; }

    @GetMapping("/seller/inventory") List<Stock> stock() { return inventory.stock(); }

    @GetMapping("/seller/products/{id}/movements") List<Movement> movements(@PathVariable UUID id) { return inventory.movements(id); }

    @GetMapping("/seller/products/{id}/reservations") List<Reservation> reservations(@PathVariable UUID id) { return inventory.reservations(id); }

    @PostMapping("/seller/products/{id}/adjustments")
    MovementCreated adjust(@PathVariable UUID id, @RequestHeader("Idempotency-Key") String key, @RequestBody Map<String, Object> body) { return inventory.adjust(id, key, new Payload(body)); }

    @GetMapping("/me/pickup-addresses") List<PickupAddress> addresses() { return inventory.addresses(); }

    @PostMapping("/me/pickup-addresses")
    PickupAddress add(@RequestBody AddressRequest body) {
        inventory.requireCarrierAccepts(body);
        return inventory.addAddress(body);
    }

    @PatchMapping("/me/pickup-addresses/{id}")
    PickupAddress edit(@PathVariable UUID id, @RequestBody AddressRequest body) {
        inventory.requireCarrierAccepts(body);
        return inventory.editAddress(id, body);
    }

    @PutMapping("/me/pickup-addresses/{id}/default") AddressSelected makeDefault(@PathVariable UUID id) { return inventory.makeDefault(id); }
}
