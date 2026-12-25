package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.TaxRuleHeader_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TaxRuleHeader_Repository extends JpaRepository<TaxRuleHeader_t, Long> {
    List<TaxRuleHeader_t> findByIsActiveTrueAndEffectiveFromLessThanEqual(LocalDate onDate);

    List<TaxRuleHeader_t> findByAccountId(Long accountId);
}
