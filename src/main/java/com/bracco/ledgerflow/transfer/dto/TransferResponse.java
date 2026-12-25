
package com.bracco.ledgerflow.transfer.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import com.bracco.ledgerflow.transfer.Transfer;

public record TransferResponse(
        UUID id,
        UUID sourceAccountId,
        String sourceAccountNumber,
        String sourceAccountHolder,
        UUID destinationAccountId,
        String destinationAccountNumber,
        String destinationAccountHolder,
        BigDecimal amount,
        Instant createdAt
) {
    public static TransferResponse from(Transfer transfer) {
        return new TransferResponse(
                transfer.getId(),
                transfer.getSourceAccount().getId(),
                transfer.getSourceAccount().getAccountNumber(),
                transfer.getSourceAccount().getAccountHolder(),
                transfer.getDestinationAccount().getId(),
                transfer.getDestinationAccount().getAccountNumber(),
                transfer.getDestinationAccount().getAccountHolder(),
                transfer.getAmount(),
                transfer.getCreatedAt()
        );
    }
}
