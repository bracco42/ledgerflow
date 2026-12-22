
package com.bracco.ledgerflow.account;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class AccountService {

    private final AccountRepository accountRepository;

    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    @Transactional
    public Account createAccount(
            String accountNumber,
            String accountHolder,
            BigDecimal initialBalance) {

        if (accountRepository.existsByAccountNumber(accountNumber)) {
            throw new AccountAlreadyExistsException(accountNumber);
        }

        if (initialBalance == null || initialBalance.signum() < 0) {
            throw new IllegalArgumentException(
                    "Initial balance cannot be negative");
        }

        Account account = new Account(
                accountNumber,
                accountHolder,
                initialBalance);

        return accountRepository.save(account);
    }
}
