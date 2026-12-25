package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxCodeRepository extends JpaRepository<TaxCode, Long> {
    List<TaxCode> findByAccountIdOrderByIdAsc(Long accountId);
    List<TaxCode> findByAccountIdAndIsActiveTrueOrderByIdAsc(Long accountId);
    Optional<TaxCode> findByAccountIdAndTaxCodeIgnoreCase(Long accountId, String taxCode);
    boolean existsByAccountIdAndTaxCodeIgnoreCase(Long accountId, String taxCode);
}
