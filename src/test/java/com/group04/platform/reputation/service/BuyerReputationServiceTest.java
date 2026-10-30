package com.group04.platform.reputation.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.group04.platform.notifications.service.Notifier;
import com.group04.platform.platform.audit.AuditLog;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.validation.RequestValidator;
import com.group04.platform.reputation.repository.ReputationRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class BuyerReputationServiceTest {
    private final ReputationRepository repository = mock(ReputationRepository.class);
    private final BuyerReputationService service = new BuyerReputationService(repository, mock(Access.class), mock(AuditLog.class), mock(Notifier.class), mock(RequestValidator.class));
    private final UUID buyer = UUID.randomUUID(), order = UUID.randomUUID(), created = UUID.randomUUID();

    private void stubInsert(int points, int before, int after) {
        when(repository.insertPenalty(eq(buyer), eq(order), eq(points), eq(before), eq(after), anyString())).thenReturn(created);
        when(repository.find(created)).thenReturn(new com.group04.platform.reputation.dto.ReputationDtos.Entry(created, "NO_PAYMENT_PENALTY", order, null, points, before, after, "overdue", null, java.time.Instant.now()));
    }

    @Test void aPenaltyNeverTakesTheScoreBelowZeroAndRecordsTheEffectiveChange() {
        when(repository.lockScore(buyer)).thenReturn(5);
        stubInsert(-5, 5, 0);
        service.recordNoPayment(buyer, order, "overdue");
        verify(repository).insertPenalty(eq(buyer), eq(order), eq(-5), eq(5), eq(0), anyString());
        verify(repository).setScore(buyer, 0);
    }

    @Test void aPenaltyAtZeroCostsNothingButIsStillRecordedOncePerOrder() {
        when(repository.lockScore(buyer)).thenReturn(0);
        stubInsert(0, 0, 0);
        service.recordNoPayment(buyer, order, "overdue");
        verify(repository).insertPenalty(eq(buyer), eq(order), eq(0), eq(0), eq(0), anyString());
    }

    @Test void anOrderAlreadyPenalisedIsNeverPenalisedAgain() {
        var existing = new com.group04.platform.reputation.dto.ReputationDtos.Entry(UUID.randomUUID(), "NO_PAYMENT_PENALTY", order, null, -10, 100, 90, "x", null, java.time.Instant.now());
        when(repository.penaltyOfOrder(order)).thenReturn(existing);
        assertThat(service.recordNoPayment(buyer, order, "overdue")).isSameAs(existing);
        verify(repository, org.mockito.Mockito.never()).insertPenalty(any(), any(), anyInt(), anyInt(), anyInt(), anyString());
    }
}
