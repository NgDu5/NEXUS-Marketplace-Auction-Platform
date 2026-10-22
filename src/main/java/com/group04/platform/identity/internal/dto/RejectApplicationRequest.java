package com.group04.platform.identity.internal.dto;

/** Staff rejection of a seller application. The reason is checked by the service (after the permission check) so the 422 message stays unchanged. */
public record RejectApplicationRequest(String reason) {}
