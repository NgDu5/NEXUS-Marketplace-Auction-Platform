package com.group04.platform.platform.integration.carrier;

import java.util.List;

/** Maps the many GHN order statuses onto the five delivery states of a Nexus shipment, and lists the states to pass through (the database allows only one step at a time). */
public final class GhnStatus {
    private GhnStatus() {}

    /** The Nexus delivery state for a GHN status, or null when the status does not change the delivery (still waiting for pickup, cancelled, unknown). */
    public static String toDelivery(String ghn) {
        if (ghn == null) return null;
        return switch (ghn) {
            case "picked", "storing", "sorting", "transporting", "money_collect_picking" -> "HANDED_OVER";
            case "delivering", "money_collect_delivering" -> "IN_TRANSIT";
            case "delivered" -> "DELIVERED";
            case "delivery_fail", "waiting_to_return", "return", "return_transporting", "return_sorting", "returning", "return_fail", "returned", "damage", "lost" -> "DELIVERY_FAILED";
            default -> null; // ready_to_pick, picking, cancel, exception, scrap and anything new
        };
    }

    private static final List<String> FORWARD = List.of("AWAITING_HANDOFF", "HANDED_OVER", "IN_TRANSIT", "DELIVERED");

    /**
     * The states to apply, in order, to move a shipment from {@code current} to {@code target}. The database accepts AWAITING_HANDOFF to HANDED_OVER to IN_TRANSIT to DELIVERED or DELIVERY_FAILED,
     * one step at a time; GHN may skip steps, so the missing ones are applied first. Empty when nothing needs to change or the move is not allowed (a final state never changes).
     */
    public static List<String> path(String current, String target) {
        if (target == null || target.equals(current) || current.equals("DELIVERED") || current.equals("DELIVERY_FAILED")) return List.of();
        if (target.equals("DELIVERY_FAILED")) return current.equals("AWAITING_HANDOFF") ? List.of("HANDED_OVER", "DELIVERY_FAILED") : List.of("DELIVERY_FAILED");
        int from = FORWARD.indexOf(current), to = FORWARD.indexOf(target);
        if (from < 0 || to <= from) return List.of();
        return FORWARD.subList(from + 1, to + 1);
    }
}
