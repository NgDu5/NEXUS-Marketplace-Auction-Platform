package com.group04.platform.platform.integration.carrier;

import com.group04.platform.platform.Failure;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * The shipping fee a buyer is quoted at checkout. With the GHN carrier it is GHN's own price for this parcel from the seller's pickup point to the buyer's address (GHN preview);
 * if GHN cannot answer, or the simulator is the carrier, it is the flat fee and the mode says so ("ESTIMATE" or "SIMULATED").
 * When GHN does answer and says no, there is no quote: the seller could not create that shipment either, so the order is not taken.
 */
@Component
public class CarrierFees {
    /** The fee in VND and where it came from: GHN, ESTIMATE (GHN did not answer) or SIMULATED. */
    public record Fee(long amount, String mode) {}

    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger(CarrierFees.class);
    /** Answers that say nothing about the parcel: our login, a timeout or too many calls. These fall back to the estimate. */
    private static final Set<Integer> NOT_ABOUT_THE_PARCEL = Set.of(401, 403, 408, 429);

    private final GhnApi ghn;
    private final boolean ghnMode;
    private final long flat;
    private final String homeProvince, homeWard, homeAddress;

    CarrierFees(GhnApi ghn, @Value("${nexus.carrier.provider:simulator}") String provider, @Value("${nexus.carrier.flat-fee:30000}") long flat,
                @Value("${nexus.carrier.ghn.from-province:}") String warehouseProvince, @Value("${nexus.carrier.ghn.from-ward:}") String warehouseWard,
                @Value("${nexus.carrier.ghn.from-address:}") String warehouseAddress) {
        this.ghn = ghn; this.ghnMode = provider.equalsIgnoreCase("ghn"); this.flat = flat;
        // a destination GHN is known to serve, to check a pickup point against: the platform warehouse, else central Ho Chi Minh City
        this.homeProvince = warehouseProvince.isBlank() ? "Hồ Chí Minh" : warehouseProvince;
        this.homeWard = warehouseWard.isBlank() ? "Phường Sài Gòn" : warehouseWard;
        this.homeAddress = warehouseAddress.isBlank() ? "12 Le Loi" : warehouseAddress;
    }

    /** Asks GHN, before an address is stored, whether it delivers there. Silent when GHN is not the carrier or cannot answer now. */
    public void requireDeliverableTo(String province, String ward, String street) {
        requireAccepted(null, province, ward, street, "Giao Hàng Nhanh chưa nhận giao tới " + ward + ", " + province);
    }

    /** The same question for a pickup point: will GHN collect a parcel there? */
    public void requireCollectableFrom(GhnApi.Pickup from) {
        requireAccepted(from, homeProvince, homeWard, homeAddress, "Giao Hàng Nhanh chưa nhận lấy hàng tại " + from.ward() + ", " + from.province());
    }

    private void requireAccepted(GhnApi.Pickup from, String toProvince, String toWard, String toAddress, String refusal) {
        if (!ghnMode) return;
        try {
            preview(from, toProvince, toWard, toAddress, 100_000L, List.of(new GhnApi.Item("Hang hoa", "KT", 1, 100_000L)));
        } catch (GhnApi.Rejected refused) {
            LOG.warn("GHN refused an address check (HTTP {}): {}", refused.httpStatus, refused.getMessage());
            if (saysNothingAboutTheAddress(refused)) return;
            throw Failure.conflict("CARRIER_REFUSED_ADDRESS", refusal + reason(refused.getMessage()) + " Hãy kiểm tra lại tỉnh/thành, phường/xã hoặc chọn địa chỉ khác.");
        } catch (RuntimeException unavailable) { LOG.warn("GHN address check not possible, address accepted unchecked: {}", unavailable.getMessage()); }
    }

    /** GHN also answers HTTP 400 when it is simply broken or busy ("Lỗi hệ thống"); only an answer about the input may refuse an address. */
    private static boolean saysNothingAboutTheAddress(GhnApi.Rejected refused) {
        String message = refused.getMessage() == null ? "" : java.text.Normalizer.normalize(refused.getMessage(), java.text.Normalizer.Form.NFC).toLowerCase(java.util.Locale.ROOT);
        return NOT_ABOUT_THE_PARCEL.contains(refused.httpStatus) || message.contains("lỗi hệ thống") || message.contains("too many request") || message.contains("is processing");
    }

    private long preview(GhnApi.Pickup from, String toProvince, String toWard, String toAddress, long goods, List<GhnApi.Item> items) {
        var names = ghn.resolve(toProvince, toWard);
        var parcel = new GhnApi.Parcel("", "Nguoi nhan", "0900000000", toAddress, names.ward(), names.province(), 500, 20, 15, 10, Math.min(goods, 5_000_000L), goods, "bao gia", items);
        return ghn.quote(parcel, from);
    }

    public boolean ghn() { return ghnMode; }

    public long flat() { return flat; }

    public Fee quote(GhnApi.Pickup from, String toProvince, String toWard, String toAddress, long goods, List<GhnApi.Item> items) {
        if (!ghnMode) return new Fee(flat, "SIMULATED");
        try {
            long fee = preview(from, toProvince, toWard, toAddress, goods, items);
            if (fee >= 0) return new Fee(fee, "GHN");
        } catch (GhnApi.Rejected refused) {
            LOG.warn("GHN refused the fee preview (HTTP {}): {}", refused.httpStatus, refused.getMessage());
            if (!NOT_ABOUT_THE_PARCEL.contains(refused.httpStatus)) throw Failure.conflict("CARRIER_REFUSED", refusalText(refused.getMessage()));
        } catch (RuntimeException unavailable) { LOG.warn("GHN fee preview failed, flat estimate used: {}", unavailable.getMessage()); }
        return new Fee(flat, "ESTIMATE");
    }

    private static String refusalText(String carrierMessage) {
        return "Giao Hàng Nhanh chưa nhận giao từ nơi lấy hàng của người bán tới địa chỉ này" + reason(carrierMessage) + " Hãy chọn địa chỉ nhận khác hoặc thử lại sau.";
    }

    /** GHN's own words, closing a sentence that is already open. */
    private static String reason(String carrierMessage) {
        String why = carrierMessage == null ? "" : carrierMessage.replaceAll("[\\p{Cntrl}\\s]+", " ").strip();
        if (why.length() > 300) why = why.substring(0, 299) + "…";
        if (!why.isEmpty() && ".!?…".indexOf(why.charAt(why.length() - 1)) < 0) why = why + ".";
        return why.isEmpty() ? "." : ". GHN trả lời: " + why;
    }
}
