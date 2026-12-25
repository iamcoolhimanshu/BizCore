package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaxTypeRepository extends JpaRepository<TaxType, Long> {
    List<TaxType> findByAccountIdOrderByIdAsc(Long accountId);
    List<TaxType> findByAccountIdAndIsActiveTrueOrderByIdAsc(Long accountId);
    Optional<TaxType> findByAccountIdAndTypeCodeIgnoreCase(Long accountId, String typeCode);
    boolean existsByAccountIdAndTypeCodeIgnoreCase(Long accountId, String typeCode);
}
