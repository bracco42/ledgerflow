
package com.bracco.ledgerflow.account;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @InjectMocks
    private AccountService accountService;

    @Test
    void shouldCreateAccountSuccessfully() {
        // Arrange
        when(accountRepository.existsByAccountNumber("ACC001"))
                .thenReturn(false);

        when(accountRepository.save(any(Account.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Account account = accountService.createAccount(
                "ACC001",
                "John Doe",
                new BigDecimal("1000.00")
        );

        // Assert
        assertNotNull(account);
        assertEquals("ACC001", account.getAccountNumber());
        assertEquals("John Doe", account.getAccountHolder());
        assertEquals(
                new BigDecimal("1000.00"),
                account.getBalance()
        );

        verify(accountRepository).save(any(Account.class));
    }

    @Test
    void shouldRejectDuplicateAccountNumber() {
        when(accountRepository.existsByAccountNumber("ACC001"))
                .thenReturn(true);

        assertThrows(
                AccountAlreadyExistsException.class,
                () -> accountService.createAccount(
                        "ACC001",
                        "John Doe",
                        new BigDecimal("1000.00")
                )
        );

        verify(accountRepository, never()).save(any(Account.class));
    }

    @Test
    void shouldRejectNegativeInitialBalance() {
        when(accountRepository.existsByAccountNumber("ACC002"))
                .thenReturn(false);

        assertThrows(
                IllegalArgumentException.class,
                () -> accountService.createAccount(
                        "ACC002",
                        "Jane Doe",
                        new BigDecimal("-100.00")
                )
        );

        verify(accountRepository, never()).save(any(Account.class));
    }
}
