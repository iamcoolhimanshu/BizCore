package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.TaxRuleDetail_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaxRuleDetail_Repository extends JpaRepository<TaxRuleDetail_t, Long> {
    List<TaxRuleDetail_t> findByTaxRuleHeaderIdAndIsActiveTrueOrderByPriorityDesc(Long taxRuleHeaderId);
}
