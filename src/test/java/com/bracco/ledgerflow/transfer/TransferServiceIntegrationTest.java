package com.bracco.ledgerflow.transfer;

import com.bracco.ledgerflow.account.Account;
import com.bracco.ledgerflow.account.AccountRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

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
}
