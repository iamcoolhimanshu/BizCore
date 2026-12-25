package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxExemption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TaxExemptionRepository extends JpaRepository<TaxExemption, Long> {
    List<TaxExemption> findByAccountIdOrderByValidFromDesc(Long accountId);
    List<TaxExemption> findByAccountIdAndPartyIdAndStatus(Long accountId, Long partyId, String status);

    @Query("SELECT e FROM TaxExemption e WHERE e.accountId = :accountId " +
           "AND e.partyId = :partyId AND e.status = 'ACTIVE' " +
           "AND e.validFrom <= :onDate AND (e.validTo IS NULL OR e.validTo >= :onDate)")
    List<TaxExemption> findActiveExemptionsForParty(@Param("accountId") Long accountId,
                                                    @Param("partyId") Long partyId,
                                                    @Param("onDate") LocalDate onDate);
}
