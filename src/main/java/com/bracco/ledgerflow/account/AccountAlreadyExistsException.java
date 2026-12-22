package com.bracco.ledgerflow.account;

public class AccountAlreadyExistsException extends RuntimeException {

    public AccountAlreadyExistsException(String accountNumber) {
        super("Account number already exists: " + accountNumber);
    }
}