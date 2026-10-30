package com.group04.platform.platform.integration.payout;

public interface PayoutAdapter {
    record Result(String status, String reference) {}

    Result submit(String reference, long amountVnd);
}
