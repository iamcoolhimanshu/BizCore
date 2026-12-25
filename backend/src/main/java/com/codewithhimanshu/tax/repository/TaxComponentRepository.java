package com.codewithhimanshu.tax.repository;

import com.codewithhimanshu.tax.entity.TaxComponent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaxComponentRepository extends JpaRepository<TaxComponent, Long> {
    List<TaxComponent> findByAccountIdAndParentTaxCodeOrderByCalcSequenceAsc(Long accountId, String parentTaxCode);
    List<TaxComponent> findByAccountIdAndParentTaxCodeAndIsActiveTrueOrderByCalcSequenceAsc(Long accountId, String parentTaxCode);
    List<TaxComponent> findByAccountIdOrderByParentTaxCodeAscCalcSequenceAsc(Long accountId);
}
