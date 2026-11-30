package com.group04.platform.identity.service;

import com.group04.platform.identity.model.DeliveryTarget;

import com.group04.platform.identity.dto.AddressResponses.Address;
import com.group04.platform.identity.dto.AddressResponses.Province;
import com.group04.platform.identity.dto.AddressResponses.Ward;
import com.group04.platform.identity.dto.DeliveryAddressRequest;
import com.group04.platform.identity.repository.DeliveryAddressRepository;
import com.group04.platform.identity.repository.UserRepository;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.group04.platform.platform.integration.carrier.CarrierFees;
import com.group04.platform.platform.validation.VietnamAddress;

@Service
@org.springframework.modulith.NamedInterface("api")
public class AddressBookService {
    private static final int MAX_ACTIVE = 10;

    private final DeliveryAddressRepository addresses;
    private final UserRepository users;
    private final Access access;
    private final RequestValidator validator;
    private final boolean ghnCarrier;
    private final CarrierFees carrier;

    AddressBookService(DeliveryAddressRepository addresses, UserRepository users, Access access, RequestValidator validator, CarrierFees carrier,
                       @org.springframework.beans.factory.annotation.Value("${nexus.carrier.provider:simulator}") String carrierProvider) {
        this.addresses = addresses; this.users = users; this.access = access; this.validator = validator; this.carrier = carrier; this.ghnCarrier = carrierProvider.equalsIgnoreCase("ghn");
    }

    /** Asked before the saving transaction starts, so the call to the carrier never holds a database connection. */
    public void requireCarrierAccepts(DeliveryAddressRequest req) {
        access.require("ADDRESS.MANAGE");
        validator.check(req);
        requireDeliverable(req);
        String[] names = addresses.geoNames(req.provinceCode(), req.wardCode());
        if (names != null) carrier.requireDeliverableTo(names[0], names[1], req.streetLine());
    }

    public List<Province> provinces() { return addresses.provinces(); }

    public List<Ward> wards(String province) { return addresses.wards(province); }

    public List<Address> list() { return addresses.ofUser(access.require("ADDRESS.MANAGE").id()); }

    @Transactional
    public Address create(DeliveryAddressRequest req) {
        var actor = access.writing("ADDRESS.MANAGE");
        validator.check(req);
        requireDeliverable(req);
        boolean first = addresses.hasNoActive(actor.id());
        if (!first && addresses.ofUser(actor.id()).stream().filter(Address::isActive).count() >= MAX_ACTIVE) throw Failure.conflict("TOO_MANY_ADDRESSES", "Tối đa " + MAX_ACTIVE + " địa chỉ đang dùng.");
        boolean makeDefault = first || Boolean.TRUE.equals(req.makeDefault());
        if (makeDefault && !first) addresses.clearDefault(actor.id());
        UUID id = addresses.insert(actor.id(), labelOf(req), req.recipientName(), req.recipientPhone(), req.provinceCode(), req.wardCode(), req.streetLine(), makeDefault);
        return addresses.find(id);
    }

    static final String DEFAULT_LABEL = "Địa chỉ giao hàng";

    private static String labelOf(DeliveryAddressRequest req) { return req.label() == null || req.label().isBlank() ? DEFAULT_LABEL : req.label(); }

    @Transactional
    public Address update(UUID id, DeliveryAddressRequest req) {
        var actor = access.writing("ADDRESS.MANAGE");
        var current = addresses.lockOwned(id, actor.id());
        if (!current.isActive()) throw Failure.conflict("ADDRESS_INACTIVE", "Địa chỉ đã ngừng dùng; hãy thêm địa chỉ mới.");
        validator.check(req);
        requireDeliverable(req);
        addresses.update(id, labelOf(req), req.recipientName(), req.recipientPhone(), req.provinceCode(), req.wardCode(), req.streetLine());
        if (Boolean.TRUE.equals(req.makeDefault()) && !current.isDefault()) { addresses.clearDefault(actor.id()); addresses.setDefault(id); }
        return addresses.find(id);
    }

    @Transactional
    public Address makeDefault(UUID id) {
        var actor = access.writing("ADDRESS.MANAGE");
        var current = addresses.lockOwned(id, actor.id());
        if (!current.isActive()) throw Failure.conflict("ADDRESS_INACTIVE", "Địa chỉ đã ngừng dùng.");
        if (!current.isDefault()) { addresses.clearDefault(actor.id()); addresses.setDefault(id); }
        return addresses.find(id);
    }

    @Transactional
    public Address deactivate(UUID id) {
        var actor = access.writing("ADDRESS.MANAGE");
        var current = addresses.lockOwned(id, actor.id());
        if (!current.isActive()) return current;
        long others = addresses.ofUser(actor.id()).stream().filter((a) -> a.isActive() && !a.id().equals(id)).count();
        if (current.isDefault() && others > 0) throw Failure.conflict("DEFAULT_ADDRESS", "Hãy chọn địa chỉ mặc định khác trước khi ngừng dùng địa chỉ này.");
        addresses.deactivate(id);
        return addresses.find(id);
    }

    public DeliveryTarget target(UUID buyer, UUID id) { return addresses.sharedActive(id, buyer); }

    public void requireCurrentCarrierWard(DeliveryTarget target) {
        if (!addresses.currentWard(target.wardCode(), target.provinceCode()))
            throw Failure.conflict("ADDRESS_OUTDATED", "Địa chỉ nhận hàng đang dùng phường/xã cũ. Hãy cập nhật phường/xã trong sổ địa chỉ rồi tính lại phí vận chuyển.");
    }

    public boolean hasDefault(UUID buyer) { return addresses.hasDefault(buyer); }

    /**
     * An auction order is created by the platform and uses the winner's default address as it is, so the address is checked before the bid:
     * with the GHN carrier a default address in a ward that no longer exists would make every won order impossible to ship.
     */
    public void requireDeliverableDefault(UUID buyer, String missingMessage) {
        if (!addresses.hasDefault(buyer)) throw Failure.conflict("ADDRESS_REQUIRED", missingMessage);
        if (!ghnCarrier) return;
        var target = addresses.defaultOrLatest(buyer);
        if (!addresses.currentWard(target.wardCode(), target.provinceCode()))
            throw Failure.conflict("ADDRESS_OUTDATED", "Địa chỉ nhận mặc định của bạn đang dùng phường/xã cũ. Hãy cập nhật trong sổ địa chỉ rồi thử lại.");
    }

    public DeliveryTarget settlementTarget(UUID buyer) {
        var target = addresses.defaultOrLatest(buyer);
        if (target != null) return target;
        var legacy = users.contact(buyer);
        if (!legacy.hasDeliveryAddress()) throw Failure.conflict("ADDRESS_REQUIRED", "Người thắng chưa có địa chỉ nhận.");
        return new DeliveryTarget(null, legacy.fullName(), legacy.phone(), null, null, null, null, legacy.deliveryAddress());
    }

    private void requireDeliverable(DeliveryAddressRequest req) {
        String problem = VietnamAddress.nameProblem(req.recipientName());
        if (problem == null) problem = VietnamAddress.phoneProblem(req.recipientPhone());
        if (problem == null) problem = VietnamAddress.streetProblem(req.streetLine());
        if (problem != null) throw Failure.invalid(problem);
        if (!addresses.supportedProvince(req.provinceCode())) throw Failure.invalid("Chưa hỗ trợ giao hàng tới tỉnh/thành này.");
        if (!addresses.wardInProvince(req.wardCode(), req.provinceCode())) throw Failure.invalid("Phường/xã không thuộc tỉnh/thành đã chọn.");
    }
}
