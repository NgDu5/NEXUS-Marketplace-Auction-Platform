package com.group04.platform.platform.integration.vnpay;

import java.util.Map;

public interface VnpayApi {
    Map<String, String> post(String url, Map<String, String> request);
}
