
package com.bracco.ledgerflow.transfer;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.bracco.ledgerflow.account.Account;
import com.bracco.ledgerflow.account.AccountRepository;
import com.bracco.ledgerflow.transfer.dto.TransferResponse;

@Testcontainers
@SpringBootTest
class TransferServiceIntegrationTest {

    @Container
    @ServiceConnection
    static final PostgreSQLContainer postgres
            = new PostgreSQLContainer("postgres:17-alpine");

    @Autowired
    private TransferService transferService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransferRepository transferRepository;

    private Account sourceAccount;
    private Account destinationAccount;

    @BeforeEach
    void setUp() {
        transferRepository.deleteAll();
        accountRepository.deleteAll();

        sourceAccount = accountRepository.saveAndFlush(
                new Account(
                        "SRC001",
                        "Source Account",
                        new BigDecimal("1000.00")
                )
        );

        destinationAccount = accountRepository.saveAndFlush(
                new Account(
                        "DST001",
                        "Destination Account",
                        new BigDecimal("500.00")
                )
        );
    }

    @Test
    void shouldTransferMoneySuccessfully() {
        transferService.transfer(
                sourceAccount.getId(),
                destinationAccount.getId(),
                new BigDecimal("100.00")
        );

        Account updatedSource = accountRepository
                .findById(sourceAccount.getId())
                .orElseThrow();

        Account updatedDestination = accountRepository
                .findById(destinationAccount.getId())
                .orElseThrow();

        assertEquals(
                0,
                new BigDecimal("900.00").compareTo(updatedSource.getBalance())
        );

        assertEquals(
                0,
                new BigDecimal("600.00").compareTo(updatedDestination.getBalance())
        );

        assertEquals(1, transferRepository.count());
    }

    @Test
    void shouldRejectTransferWhenBalanceIsInsufficient() {
        assertThrows(
                InsufficientFundsException.class,
                () -> transferService.transfer(
                        sourceAccount.getId(),
                        destinationAccount.getId(),
                        new BigDecimal("2000.00")
                )
        );

        Account unchangedSource = accountRepository
                .findById(sourceAccount.getId())
                .orElseThrow();

        assertEquals(
                0,
                new BigDecimal("1000.00").compareTo(unchangedSource.getBalance())
        );

        assertEquals(0, transferRepository.count());
    }

    @Test
    void shouldRejectTransferBetweenSameAccount() {
        assertThrows(
                IllegalArgumentException.class,
                () -> transferService.transfer(
                        sourceAccount.getId(),
                        sourceAccount.getId(),
                        new BigDecimal("100.00")
                )
        );

        assertEquals(0, transferRepository.count());
    }

    @Test
    void shouldReturnTransfersWithAccountDetails() {
        transferService.transfer(
                sourceAccount.getId(),
                destinationAccount.getId(),
                new BigDecimal("100.00")
        );

        Page<TransferResponse> result = transferService.getTransfers(
                PageRequest.of(0, 10)
        );

        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getContent().size());

        TransferResponse response = result.getContent().get(0);

        assertEquals(sourceAccount.getId(), response.sourceAccountId());
        assertEquals("SRC001", response.sourceAccountNumber());
        assertEquals("Source Account", response.sourceAccountHolder());

        assertEquals(destinationAccount.getId(), response.destinationAccountId());
        assertEquals("DST001", response.destinationAccountNumber());
        assertEquals("Destination Account", response.destinationAccountHolder());

        assertEquals(
                0,
                new BigDecimal("100.00").compareTo(response.amount())
        );

        assertNotNull(response.createdAt());
    }

    @Test
    void shouldPaginateTransfers() {
        transferService.transfer(
                sourceAccount.getId(),
                destinationAccount.getId(),
                new BigDecimal("100.00")
        );

        transferService.transfer(
                sourceAccount.getId(),
                destinationAccount.getId(),
                new BigDecimal("50.00")
        );

        Page<TransferResponse> firstPage = transferService.getTransfers(
                PageRequest.of(0, 1)
        );

        Page<TransferResponse> secondPage = transferService.getTransfers(
                PageRequest.of(1, 1)
        );

        assertEquals(2, firstPage.getTotalElements());
        assertEquals(2, firstPage.getTotalPages());

        assertEquals(1, firstPage.getContent().size());
        assertEquals(1, secondPage.getContent().size());

        assertNotEquals(
                firstPage.getContent().get(0).id(),
                secondPage.getContent().get(0).id()
        );
    }
}
