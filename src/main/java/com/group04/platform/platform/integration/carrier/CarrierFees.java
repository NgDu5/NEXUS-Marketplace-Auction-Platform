package com.group04.platform.platform.integration.carrier;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * The shipping fee a buyer is quoted at checkout. With the GHN carrier it is GHN's own price for this parcel from the seller's pickup point to the buyer's address (GHN preview);
 * if GHN cannot answer, or the simulator is the carrier, it is the flat fee and the mode says so ("ESTIMATE" or "SIMULATED").
 */
@Component
public class CarrierFees {
    /** The fee in VND and where it came from: GHN, ESTIMATE (GHN did not answer) or SIMULATED. */
    public record Fee(long amount, String mode) {}

    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger(CarrierFees.class);

    private final GhnApi ghn;
    private final boolean ghnMode;
    private final long flat;

    CarrierFees(GhnApi ghn, @Value("${nexus.carrier.provider:simulator}") String provider, @Value("${nexus.carrier.flat-fee:30000}") long flat) {
        this.ghn = ghn; this.ghnMode = provider.equalsIgnoreCase("ghn"); this.flat = flat;
    }

    public boolean ghn() { return ghnMode; }

    public long flat() { return flat; }

    public Fee quote(GhnApi.Pickup from, String toProvince, String toWard, String toAddress, long goods, List<GhnApi.Item> items) {
        if (!ghnMode) return new Fee(flat, "SIMULATED");
        try {
            var names = ghn.resolve(toProvince, toWard);
            var parcel = new GhnApi.Parcel("", "Nguoi nhan", "0900000000", toAddress, names.ward(), names.province(), 500, 20, 15, 10, Math.min(goods, 5_000_000L), goods, "bao gia", items);
            long fee = ghn.quote(parcel, from);
            if (fee >= 0) return new Fee(fee, "GHN");
        } catch (RuntimeException unavailable) { LOG.warn("GHN fee preview failed, flat estimate used: {}", unavailable.getMessage()); }
        return new Fee(flat, "ESTIMATE");
    }
}
