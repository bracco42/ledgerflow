
package com.bracco.ledgerflow.transfer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.bracco.ledgerflow.transfer.dto.CreateTransferRequest;
import com.bracco.ledgerflow.transfer.dto.TransferResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransferResponse createTransfer(
            @Valid @RequestBody CreateTransferRequest request) {

        Transfer transfer = transferService.transfer(
                request.sourceAccountId(),
                request.destinationAccountId(),
                request.amount()
        );

        return TransferResponse.from(transfer);
    }

    @GetMapping
    public Page<TransferResponse> getTransfers(
            @PageableDefault(size = 10) Pageable pageable) {

        return transferService.getTransfers(pageable);
    }
}
