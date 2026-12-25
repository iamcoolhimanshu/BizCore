package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaxRateRepository extends JpaRepository<TaxRate, Long> {
    List<TaxRate> findByAccountIdAndTaxCodeOrderByEffectiveFromDesc(Long accountId, String taxCode);
    List<TaxRate> findByAccountIdOrderByTaxCodeAscEffectiveFromDesc(Long accountId);

    @Query("SELECT r FROM TaxRate r WHERE r.accountId = :accountId AND UPPER(r.taxCode) = UPPER(:taxCode) " +
           "AND r.effectiveFrom <= :onDate AND (r.effectiveTo IS NULL OR r.effectiveTo >= :onDate) " +
           "AND (r.rateStatus IS NULL OR r.rateStatus = 'ACTIVE') ORDER BY r.effectiveFrom DESC")
    List<TaxRate> findActiveRatesOnDate(@Param("accountId") Long accountId,
                                        @Param("taxCode") String taxCode,
                                        @Param("onDate") LocalDate onDate);
}
