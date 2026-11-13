package com.group04.platform.inventory.service;

import com.group04.platform.inventory.model.PickupAddress;

import com.group04.platform.catalog.service.CatalogService;
import com.group04.platform.inventory.dto.AddressRequest;
import com.group04.platform.inventory.dto.AdjustRequest;
import com.group04.platform.inventory.dto.InventoryResponses.AddressSelected;
import com.group04.platform.inventory.dto.InventoryResponses.Movement;
import com.group04.platform.inventory.dto.InventoryResponses.MovementCreated;
import com.group04.platform.inventory.dto.InventoryResponses.Reservation;
import com.group04.platform.inventory.dto.InventoryResponses.Stock;
import com.group04.platform.inventory.repository.PickupAddressRepository;
import com.group04.platform.inventory.repository.StockRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.idempotency.Canonical;
import com.group04.platform.platform.idempotency.IdempotencyKey;
import com.group04.platform.platform.idempotency.Payload;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@org.springframework.modulith.NamedInterface("api")
public class InventoryService {
    private final StockRepository stock;
    private final PickupAddressRepository addresses;
    private final CatalogService catalog;
    private final Access access;
    private final RequestValidator validator;

    InventoryService(StockRepository stock, PickupAddressRepository addresses, CatalogService catalog, Access access, RequestValidator validator) {
        this.stock = stock; this.addresses = addresses; this.catalog = catalog; this.access = access; this.validator = validator;
    }

    public List<Stock> stock() { return stock.stockOf(access.require("INVENTORY.ADJUST").id()); }

    public List<Movement> movements(UUID product) {
        var actor = access.require("INVENTORY.ADJUST");
        stock.requireOwnedProduct(product, actor.id());
        return stock.movements(product);
    }

    public List<Reservation> reservations(UUID product) {
        var actor = access.require("INVENTORY.ADJUST");
        stock.requireOwnedProduct(product, actor.id());
        return stock.reservations(product);
    }

    @Transactional
    public MovementCreated adjust(UUID productId, String idempotencyKey, Payload body) {
        var actor = access.writing("INVENTORY.ADJUST");
        var product = catalog.lockOwned(productId, actor.id());
        AdjustRequest req = body.as(AdjustRequest.class);
        validator.check(req);
        int delta = req.delta();
        if (delta == 0 || Math.abs((long) delta) > 1_000_000) throw Failure.invalid("Điều chỉnh khác 0 và tối đa 1.000.000 đơn vị.");
        String operationKey = "adjust:" + actor.id() + ":" + IdempotencyKey.require(idempotencyKey);
        String hash = Hashing.sha256(productId + ":" + Canonical.json(body.raw()));
        if (!stock.operationExists(operationKey) && (long) product.onHandQuantity() + delta < product.reservedQuantity())
            throw Failure.conflict("OUT_OF_STOCK", "Không được giảm tồn xuống dưới số đang giữ.");
        return new MovementCreated(stock.adjust(productId, delta, operationKey, hash, actor.id(), req.reason()));
    }

    public List<PickupAddress> addresses() { return addresses.ofUser(access.require("PRODUCT.CREATE").id()); }

    @Transactional
    public PickupAddress addAddress(AddressRequest req) {
        var actor = access.writing("PRODUCT.CREATE");
        validator.check(req);
        var geo = geo(req);
        return addresses.insert(actor.id(), req.label(), req.contactName(), req.contactPhone(), geo.text(), addresses.hasNoActive(actor.id()), geo.province(), geo.ward(), geo.street());
    }

    /** A pickup point's address: province, ward and street from the same pickers as the buyer's address book (the full text is built here), or the old free text. */
    private record Geo(String text, String province, String ward, String street) {}

    private Geo geo(AddressRequest req) {
        if (req.structured()) {
            String street = req.streetLine();
            if (street == null || street.length() < 5 || !street.matches(".*[A-Za-zÀ-ỹ].*")) throw Failure.invalid("Số nhà, tên đường cần ít nhất 5 ký tự và có chữ cái.");
            String[] names = addresses.geoNames(req.provinceCode(), req.wardCode());
            if (names == null) throw Failure.invalid("Tỉnh/thành và phường/xã không khớp danh mục hành chính.");
            return new Geo(street + ", " + names[1] + ", " + names[0], req.provinceCode(), req.wardCode(), street);
        }
        if (req.address() == null || req.address().isBlank()) throw Failure.invalid("Chọn tỉnh/thành, phường/xã và nhập số nhà, tên đường.");
        return new Geo(req.address(), null, null, null);
    }

    @Transactional
    public PickupAddress editAddress(UUID id, AddressRequest req) {
        var actor = access.writing("PRODUCT.CREATE");
        var old = addresses.lockOwned(id, actor.id());
        boolean active = req.activeFlag();
        if (!active && old.isDefault()) throw Failure.conflict("DEFAULT_ADDRESS", "Hãy chuyển địa chỉ mặc định trước khi ngừng dùng.");
        validator.check(req);
        var geo = geo(req);
        addresses.update(id, req.label(), req.contactName(), req.contactPhone(), geo.text(), active, geo.province(), geo.ward(), geo.street());
        return addresses.find(id);
    }

    @Transactional
    public AddressSelected makeDefault(UUID id) {
        var actor = access.writing("PRODUCT.CREATE");
        addresses.lockActiveOwned(id, actor.id());
        addresses.clearDefault(actor.id());
        addresses.setDefault(id);
        return new AddressSelected(id);
    }

    public void provisionFirstPickup(UUID seller, String shopName, String contactName, String contactPhone, String address) {
        if (!addresses.hasNoActive(seller)) return;
        String label = ("Kho " + shopName);
        addresses.insert(seller, label.length() > 100 ? label.substring(0, 100) : label, contactName, contactPhone, address, true, null, null, null);
    }

    public PickupAddress pickup(UUID seller) { return addresses.sharedDefault(seller); }

    public UUID reserve(UUID product, int quantity, UUID orderItem, UUID auction, String creationKey, String requestHash, UUID actor) {
        UUID id = stock.insertHold(product, orderItem, auction, quantity, creationKey, requestHash);
        stock.reserve(product, quantity, "reserve:" + id, requestHash, id, actor);
        return id;
    }

    public void transferAuctionHold(UUID auction, UUID orderItem, String requestHash) {
        var hold = stock.lockAuctionHold(auction);
        stock.moveHoldToOrderItem(hold.id(), orderItem);
        stock.recordTransfer(hold.productId(), "transfer:" + auction, requestHash, hold.id());
    }

    public void confirmHolds(UUID order) { stock.confirmHolds(order); }

    public void releaseOrderHolds(UUID order, String reason) {
        for (var hold : stock.lockHoldsOfOrder(order)) if (hold.status().equals("HELD") || hold.status().equals("CONFIRMED")) stock.release(hold, reason);
    }

    public void restockOrder(UUID order, String reason) {
        for (var line : stock.linesOfOrder(order)) stock.restock(line, Hashing.sha256("restock:" + line.itemId()), reason);
    }

    public void releaseCancelledAuctionHold(UUID auction, String auctionRequestHash) {
        var hold = stock.lockAuctionHold(auction);
        if (hold.status().equals("HELD")) stock.releaseCancelled(hold.productId(), auction, auctionRequestHash, hold.id());
    }

    public void releaseUnsoldAuctionHold(UUID auction, String auctionRequestHash) {
        var hold = stock.lockAuctionHold(auction);
        stock.releaseUnsold(hold.productId(), auction, auctionRequestHash, hold.id());
    }
}
