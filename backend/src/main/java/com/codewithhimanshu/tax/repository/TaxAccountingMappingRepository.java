package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxAccountingMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxAccountingMappingRepository extends JpaRepository<TaxAccountingMapping, Long> {
    List<TaxAccountingMapping> findByAccountIdOrderByIdAsc(Long accountId);
    List<TaxAccountingMapping> findByAccountIdAndTaxCode(Long accountId, String taxCode);
    Optional<TaxAccountingMapping> findByAccountIdAndTaxCodeAndComponentCodeAndTaxNature(
            Long accountId, String taxCode, String componentCode, String taxNature);
    List<TaxAccountingMapping> findByAccountIdAndIsActiveTrue(Long accountId);
}
