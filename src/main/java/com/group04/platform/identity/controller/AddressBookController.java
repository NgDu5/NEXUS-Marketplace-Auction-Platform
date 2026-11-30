package com.group04.platform.identity.controller;

import com.group04.platform.identity.service.AddressBookService;
import com.group04.platform.identity.dto.AddressResponses.Address;
import com.group04.platform.identity.dto.AddressResponses.Province;
import com.group04.platform.identity.dto.AddressResponses.Ward;
import com.group04.platform.identity.dto.DeliveryAddressRequest;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Sổ địa chỉ")
@RestController
@RequestMapping("/api/v1")
class AddressBookController {
    private final AddressBookService book;

    AddressBookController(AddressBookService book) { this.book = book; }

    @GetMapping("/geo/provinces") List<Province> provinces() { return book.provinces(); }

    @GetMapping("/geo/provinces/{code}/wards") List<Ward> wards(@PathVariable String code) { return book.wards(code); }

    @GetMapping("/me/addresses") List<Address> list() { return book.list(); }

    @PostMapping("/me/addresses")
    Address create(@RequestBody DeliveryAddressRequest body) {
        book.requireCarrierAccepts(body);
        return book.create(body);
    }

    @PatchMapping("/me/addresses/{id}")
    Address update(@PathVariable UUID id, @RequestBody DeliveryAddressRequest body) {
        book.requireCarrierAccepts(body);
        return book.update(id, body);
    }

    @PutMapping("/me/addresses/{id}/default") Address makeDefault(@PathVariable UUID id) { return book.makeDefault(id); }

    @PostMapping("/me/addresses/{id}/deactivate") Address deactivate(@PathVariable UUID id) { return book.deactivate(id); }
}
