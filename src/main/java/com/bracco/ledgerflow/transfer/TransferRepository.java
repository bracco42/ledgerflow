
package com.bracco.ledgerflow.transfer;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransferRepository extends JpaRepository<Transfer, UUID> {

    @EntityGraph(attributePaths = {
            "sourceAccount",
            "destinationAccount"
    })
    Page<Transfer> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
