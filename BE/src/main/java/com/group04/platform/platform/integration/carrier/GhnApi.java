package com.group04.platform.platform.integration.carrier;

import java.util.List;

/** The part of the GHN (Giao Hang Nhanh) public API v2 that Nexus uses: create an order, read its status, cancel it. */
public interface GhnApi {
    /** One item of the parcel. */
    record Item(String name, String code, int quantity, long price) {}

    /** What Nexus sends: the receiver, the parcel, its declared value and the items. The pickup point is the GHN shop's registered address unless the from_* fields are set. */
    record Parcel(String clientOrderCode, String toName, String toPhone, String toAddress, String toWard, String toProvince, int weightGrams, int lengthCm, int widthCm, int heightCm,
                  long insuranceValue, long orderValue, String note, List<Item> items) {}

    /** GHN's answer to a created order. */
    record Created(String orderCode, long totalFee, String expectedDeliveryTime) {}

    /** The current state of an order at GHN (status code such as ready_to_pick, delivering, delivered, delivery_fail ...). */
    record Info(String status, String updatedDate) {}

    /** The call failed in a way that is known and final (GHN answered an error). */
    final class Rejected extends RuntimeException {
        public final int httpStatus;
        public Rejected(int httpStatus, String message) { super(message); this.httpStatus = httpStatus; }
    }

    /** The province and ward names exactly as GHN knows them. */
    record Names(String province, String ward) {}

    /** Maps the names of our address book to GHN's canonical names; when GHN cannot be asked or has no match, the names are returned unchanged and GHN decides. */
    default Names resolve(String province, String ward) { return new Names(province, ward); }

    /** A pickup point: contact, street, ward and province in our spelling (the names are resolved to GHN's before they are sent). */
    record Pickup(String name, String phone, String address, String ward, String province) {}

    /** Creates the order at the given pickup point (null: the platform warehouse from the settings, else the GHN shop's registered address). */
    default Created create(Parcel parcel, Pickup from) { return create(parcel); }

    /** What GHN would charge for this parcel from this pickup point (VND), without creating an order. */
    default long quote(Parcel parcel, Pickup from) { throw new UnsupportedOperationException("quote is not available"); }

    /** Creates the order. Re-sending the same clientOrderCode returns the existing order code (GHN deduplicates), so a retry after a timeout is safe. */
    Created create(Parcel parcel);

    Info info(String orderCode);

    /** Cancels while GHN still allows it; returns false when GHN refused (already picked up). */
    boolean cancel(String orderCode, String reasonCode, String reason);
}
