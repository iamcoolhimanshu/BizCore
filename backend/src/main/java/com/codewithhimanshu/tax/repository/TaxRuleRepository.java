package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaxRuleRepository extends JpaRepository<TaxRule, Long> {
    List<TaxRule> findByAccountIdOrderByPriorityAsc(Long accountId);
    List<TaxRule> findByAccountIdAndIsActiveTrueOrderByPriorityAsc(Long accountId);
    Optional<TaxRule> findByAccountIdAndRuleCodeIgnoreCase(Long accountId, String ruleCode);

    @Query("SELECT r FROM TaxRule r WHERE r.accountId = :accountId AND r.isActive = true " +
           "AND (r.effectiveFrom IS NULL OR r.effectiveFrom <= :onDate) " +
           "AND (r.effectiveTo IS NULL OR r.effectiveTo >= :onDate) " +
           "AND (r.applicableModule = 'ALL' " +
           "     OR UPPER(r.applicableModule) = UPPER(:module) " +
           "     OR (UPPER(:module) = 'ACCOUNTS_RECEIVABLE' AND UPPER(r.applicableModule) = 'AR') " +
           "     OR (UPPER(:module) = 'ACCOUNTS_PAYABLE' AND UPPER(r.applicableModule) = 'AP') " +
           "     OR (UPPER(:module) = 'AR' AND UPPER(r.applicableModule) = 'ACCOUNTS_RECEIVABLE') " +
           "     OR (UPPER(:module) = 'AP' AND UPPER(r.applicableModule) = 'ACCOUNTS_PAYABLE')) " +
           "AND (r.transactionType = 'ALL' OR UPPER(r.transactionType) = UPPER(:txType)) " +
           "ORDER BY r.priority ASC")
    List<TaxRule> findCandidateRules(@Param("accountId") Long accountId,
                                     @Param("module") String module,
                                     @Param("txType") String txType,
                                     @Param("onDate") LocalDate onDate);
}
