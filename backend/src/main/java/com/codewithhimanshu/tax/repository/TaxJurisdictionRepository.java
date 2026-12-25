package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxJurisdiction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxJurisdictionRepository extends JpaRepository<TaxJurisdiction, Long> {
    List<TaxJurisdiction> findByAccountIdOrderByIdAsc(Long accountId);
    List<TaxJurisdiction> findByAccountIdAndIsActiveTrueOrderByIdAsc(Long accountId);
    Optional<TaxJurisdiction> findByAccountIdAndJurisdictionCodeIgnoreCase(Long accountId, String jurisdictionCode);
    Optional<TaxJurisdiction> findByAccountIdAndStateCodeIgnoreCase(Long accountId, String stateCode);
}
