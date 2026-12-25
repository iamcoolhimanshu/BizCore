package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxCalculationSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaxCalculationSnapshotRepository extends JpaRepository<TaxCalculationSnapshot, Long> {
    List<TaxCalculationSnapshot> findByAccountIdAndModuleAndTransactionIdOrderByLineIdAsc(
            Long accountId, String module, Long transactionId);
    List<TaxCalculationSnapshot> findByAccountIdAndTransactionNumberOrderByLineIdAsc(
            Long accountId, String transactionNumber);
    List<TaxCalculationSnapshot> findTop50ByAccountIdOrderByCalculatedAtDesc(Long accountId);
}
