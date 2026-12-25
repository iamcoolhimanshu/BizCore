package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PricingConditionMaster_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PricingConditionMaster_Repository extends JpaRepository<PricingConditionMaster_t, Long> {
    List<PricingConditionMaster_t> findByAccountId(Long accountId);

    List<PricingConditionMaster_t> findByAccountIdAndIsActiveTrueOrderByStepSequenceAsc(Long accountId);

    List<PricingConditionMaster_t> findByIsActiveTrueOrderByStepSequenceAsc();

    Optional<PricingConditionMaster_t> findByConditionType(String conditionType);
}
