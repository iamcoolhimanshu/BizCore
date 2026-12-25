package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PricingConditionDetail_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PricingConditionDetail_Repository extends JpaRepository<PricingConditionDetail_t, Long> {
    List<PricingConditionDetail_t> findByConditionHeaderIdOrderByScaleFromQtyAsc(Long conditionHeaderId);

    void deleteByConditionHeaderId(Long conditionHeaderId);
}
