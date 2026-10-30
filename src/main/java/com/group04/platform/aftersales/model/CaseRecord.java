package com.group04.platform.aftersales.model;

import java.time.Instant;
import java.util.UUID;

public record CaseRecord(UUID id, UUID orderId, String orderNumber, UUID buyerId, UUID sellerId, String caseType, String status, UUID openedBy, Instant openedAt, String summary, String complaintKind, String detail,
                      String sellerResponse, Instant sellerRespondedAt, UUID assignedTo, String assigneeName, Instant assignedAt, Instant dueAt, String returnStatus, String returnNote, Instant returnUpdatedAt,
                      String decision, String decisionNote, UUID decidedBy, Instant decidedAt, int version) {}
