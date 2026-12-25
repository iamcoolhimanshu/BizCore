package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PricingConditionHeader_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PricingConditionHeader_Repository extends JpaRepository<PricingConditionHeader_t, Long> {
    List<PricingConditionHeader_t> findByAccountId(Long accountId);

    List<PricingConditionHeader_t> findByConditionTypeAndIsActiveTrue(String conditionType);

    List<PricingConditionHeader_t> findByConditionTypeAndCustomerIdAndIsActiveTrue(String conditionType, Long customerId);

    List<PricingConditionHeader_t> findByConditionTypeAndProductIdAndIsActiveTrue(String conditionType, Long productId);

    List<PricingConditionHeader_t> findByConditionTypeAndCustomerIdAndProductIdAndIsActiveTrueAndValidFromLessThanEqualAndValidToGreaterThanEqual(
            String conditionType, Long customerId, Long productId, LocalDate onDate1, LocalDate onDate2);

    List<PricingConditionHeader_t> findByConditionTypeAndProductIdAndIsActiveTrueAndValidFromLessThanEqual(
            String conditionType, Long productId, LocalDate onDate);
}
